# For a few GTEx tissues: candidate slides and their pyramid levels (one DICOM
# instance per level), with the public URL of each. Writes slides.json.
import json, sys
from idc_index import IDCClient

OUT = sys.argv[1]
c = IDCClient()
c.fetch_index("sm_index")
c.fetch_index("sm_instance_index")
print("sm_instance_index columns:", c.sql_query("SELECT * FROM sm_instance_index LIMIT 1").columns.tolist())

TISSUES = ["Esophageal mucous membrane", "Skin of lower leg", "Adipose tissue", "Skeletal muscle", "Tibial nerve", "Transverse colon"]
out = {}
for t in TISSUES:
    s = c.sql_query(f"""
      SELECT s.SeriesInstanceUID, s.ContainerIdentifier, s.min_PixelSpacing_2sf AS um, s.max_TotalPixelMatrixColumns AS w,
             s.max_TotalPixelMatrixRows AS h, i.crdc_series_uuid, i.series_size_MB, i.PatientAge, i.license_short_name
      FROM sm_index s JOIN index i ON s.SeriesInstanceUID = i.SeriesInstanceUID
      WHERE i.collection_id = 'gtex' AND s.primaryAnatomicStructure_CodeMeaning = '{t}'
      ORDER BY i.series_size_MB DESC LIMIT 6""")
    rows = []
    for _, r in s.iterrows():
        inst = c.sql_query(f"""SELECT * FROM sm_instance_index WHERE SeriesInstanceUID = '{r.SeriesInstanceUID}'""")
        levels = []
        for _, x in inst.iterrows():
            d = x.to_dict()
            levels.append({k: (v if isinstance(v, (int, float, str)) or v is None else str(v)) for k, v in d.items()})
        rows.append({**{k: (v if isinstance(v, (int, float, str)) else str(v)) for k, v in r.to_dict().items()}, "levels": levels})
    out[t] = rows
    print(t, [(r["ContainerIdentifier"], r["w"], r["h"], r["um"], round(r["series_size_MB"])) for r in rows])
json.dump(out, open(OUT, "w"), indent=1, default=str)
