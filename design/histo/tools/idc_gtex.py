# Which GTEx slides exist in the Imaging Data Commons, by tissue, and the
# licence each carries. Read-only: queries the index shipped with idc-index.
import json, sys
from idc_index import IDCClient

c = IDCClient()
c.fetch_index("sm_index")
cols = c.sql_query("SELECT * FROM sm_index LIMIT 1").columns.tolist()
print("sm_index columns:", cols)
ix_cols = c.sql_query("SELECT * FROM index LIMIT 1").columns.tolist()
print("index columns:", ix_cols)

q = """
SELECT s.primaryAnatomicStructure_CodeMeaning AS tissue, COUNT(*) AS n, ANY_VALUE(i.license_short_name) AS licence
FROM sm_index s JOIN index i ON s.SeriesInstanceUID = i.SeriesInstanceUID
WHERE i.collection_id = 'gtex'
GROUP BY 1 ORDER BY 2 DESC
"""
print(c.sql_query(q).to_string())
