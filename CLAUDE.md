# MyPromo — decisions that must not be re-litigated

Rules established by the project owner. Follow them; do not re-derive them.

## Course content

- **Vessels always come before lymphatics.** In ANATOMIE both
  `Les vaisseaux tête et cou` and `Lymphatiques tête–cou` are numbered `-5-`
  in Drive. Vessels are 5, lymphatics 5b. This is a fact about the course,
  not a guess — never reorder them and never flag it as unresolved again.

- **Lectures belong to a chapter and are numbered straight through the module.**
  Files Drive leaves unnumbered continue from where the numbered ones stop —
  ANATOMIE runs 1–10 for الرأس والعنق, then 11–18 for التشريح العصبي. Never
  show a lecture with a dash instead of a number.

## Language

**Every piece of study content is French**, in both interfaces. Students never
study in Arabic and do not know the anatomical terms in Arabic — French is a
necessity, not a preference.

- Interface chrome — menus, buttons, screen names, labels — is Arabic, RTL,
  **by default. It can also be French, LTR**: the university is not only
  Arabic-speaking, and some students read no Arabic at all. Chosen per phone
  (cookie `mp-lang`), from a pill on the sign-in and waiting screens that
  names the other language in that language, and from أنا ← اللغة.
- **All study content is French.** Lecture titles, chapter names where they
  name material, MCQs, flashcards, answer explanations, notes. Always.
- **`S1` and `S2` are never translated.** That is what students say.
- **Nor are Laboratoire, Flashcards and QCM** (owner, 2026-12-03), in either
  interface. «اختبر نفسك» is called QCM.
- Module and lecture names stay in French, exactly as they appear in Drive.
- Never write a medical or anatomical term in Arabic. Nobody uses them.

## Two interface languages

- **The Arabic is the key.** A screen writes `t('الدراسة')`; in Arabic that is
  the text, in French it is looked up in `lib/i18n-fr.js`. A string with no
  French entry shows in Arabic rather than not at all. Values go in braces:
  `t('أصبت {mine} من {of}.', { mine, of })` — **a sentence is one key**, never
  pieces glued round a number, because French puts the words in another order.
- `const t = useT()` in a client component, `const t = await getT()` in a
  server component or a route. `t.lang` is the language. Counting goes
  through `plural()` and its friends in `lib/i18n.js`: Arabic has its own
  forms up to ten, French has one and many.
- **Every new interface string goes through t() and gets its French line**
  in the same change. Untranslated Arabic on a French screen is a bug.
- What students write is never translated, and keeps `dir="auto"`.
- **What is stored or sent to somebody else stays Arabic**: push messages
  (`lib/notify.js`), a post's fallback body. The phone that does the writing
  is not the phone that reads it. The in-app list of notifications is drawn
  from each one's kind, so that one is translated.
- The panel (`/admin`) is Arabic only and pins itself RTL.
- **Layout is written in logical terms**: `inset-inline-end`,
  `text-align: start`, `margin-inline`. The app was written RTL-only, and
  `left:` there meant "the far side"; in French it lands on the text. A
  picture that sits opposite the text is at the inline end.
- `chev` points the way you go, `chevR` the way back; both turn round in
  French. A back link with `chev` points forward in one of the two languages.
- `/privacy` and `/delete-account` follow the app's language unless the link
  says `?lang=`. `/download` is static and Arabic; `/feedback` has its own
  switch.

## The Drive

- The `UNEM-PCEM2` folder is **owned by someone else** (`gahethmane@gmail.com`)
  and shared read-only. **Never rename, move or modify anything in it.**
- Files are shared `anyone with the link` — a server may fetch them.
- Clean display names live in `lib/data.js` and point at untouched originals.

## Subject pictures

- **A subject is a pale card of its colour with a drawn object**
  (`components/SubjectBanner.js`, owner 2026-12-03). **Never a 3D render for a
  subject** — refused twice (2026-10-29, 2026-12-03). Renders stay for anatomy
  regions and lessons, the histology lab and «Anatomie 3D».
- `glyphOf` in `lib/subjectArt.js` reads the field off the subject's name, most
  specific first; `public/subjects/<glyph>.svg` is its object, written by
  `scripts/subject-art.mjs` in the family of `components/ProArt.js`. Every
  catalogued subject maps to one; check a new year's names and add a rule (and
  a drawing) rather than let one fall to the book. `SubjectTile` is the same
  object as a square, for lists.

## Design

- **A white page (black in the dark), grey tiles, green only on what is
  pressed** (owner, 2026-12-26), on every screen. **Never a big green head, never
  purple.** A screen's `.head` is the page's own colour: a bold title and a round
  grey way back, still sticky. Tokens: `--bg` the page, `--surface`/`--tile` a
  tile, `--press`/`--on-press` a button and its text (dark text in the dark:
  never type `#fff` on `--press`), `--soft` a chosen thing. The panel keeps the
  old white-on-grey, pinned on `.admin`.
- Mock up a new screen and show it before building it.
- **No gray helper line under a title.** A title says what it is; a second
  line exists only when it carries a fact (a count, a date, an author).
- Typeface is **Alexandria**, Arabic and Latin in one face.
- **The font is served from our own domain**, through `next/font`. It was a
  `<link>` to fonts.googleapis.com, and a browser will not paint a page until
  a stylesheet answers — which on mobile data is most of why a screen took
  seconds to appear. Never put a render-blocking third-party request back.
- One icon set (Lucide paths, stroke 2), one radius, one shadow.
- Orange is a streak's flame (`--fire`) and nothing else. Wrong and leaving are
  red (`--wrong`); a count that waits for you is green.
- **Dark mode is a switch** (الرئيسية's head, أنا ← الوضع الليلي), kept per
  phone in the cookie `mp-theme` and put on `<html data-theme>` by the layout,
  so the first paint is already the right one. The tokens have a dark set in
  `globals.css`; the colours typed by hand in the rules are converted by
  `scripts/build-dark-css.mjs` into `app/dark.css`, run before every build —
  never edit that file. Banners, the violet head and the reader's pages keep
  their own colours.
- Touch targets are never below 44px.
- **An iPad gets the whole glass** (owner, 2026-10-29: iPad students «hate»
  the phone-shaped window). The iOS app was built iPhone-only
  (`TARGETED_DEVICE_FAMILY = 1`), so iPadOS ran it in a phone-sized window —
  nothing on the website can change that; the project now says `"1,2"` and it
  takes a new store version (with iPad screenshots) to reach them. The site
  itself already fills a tablet: every v2 head and sheet is a full-width band
  of the card grid above 820px, its contents held to a readable width.

## Accounts

- **Sign-up takes an email, a password and a year — no confirmation email.**
  Supabase's built-in mailer sends about two an hour; it cost us an evening.
  The magic link stays as an option, it is just not the only door.
- **Approval is the gate, not the inbox.** A new profile is `pending` and
  every policy is written against `is_approved()`, so a new account reads
  nothing until somebody approves it in اللوحة ← الأعضاء.
- The student picks their own promo at sign-up. An admin changes it if wrong.
- **A forgotten password is a request staff answer, not an emailed link**
  (owner, 2026-11-28). The link opened in the phone's browser, which lacks
  the half of the sign-in the app started, so it landed on the door again.
  «نسيت كلمة السر؟» takes an email, username or number and writes
  `password_reset_asked` to `audit_log` (same answer whether the account
  exists); اللوحة ← الأعضاء lists open requests above every tab, and
  «كلمة سر مؤقتة» (also on every member's row) makes one, shown once, with a
  WhatsApp button. It marks the account `must_change_pw`, and the door asks
  for a password of their own right after they sign in with it. Nobody can
  read a password — Supabase keeps only a hash. Only the owner may reset a
  staff account.
- **An unapproved account sees one screen: `/waiting`.** Enforced in the
  middleware, in one place, because the screen somebody adds next month is
  the one that would forget it. Row-level security alone produced an app that
  looked normal and failed one button at a time — an empty feed and a
  composer that took a photograph and then refused to post it.

## Two doors

- **The app and the panel are separate pages with separate sign-ins.** The
  app's front door lands everybody in the app — staff included. The panel is
  reached by going to `/admin` and signing in there with a staff email.
- **Nothing in the student app links to the panel.** Not a card on الملف, not
  a redirect after sign-in. It is reached by typing the address.
- A magic link asked for at the panel door comes back to the panel; one asked
  for at the app's door comes back to the app.
- **A staff email with no profile row gets one.** Somebody can hold an account
  in `auth.users` and no profile — made in Supabase's dashboard, or a sign-up
  that fell over. `syncStaffRole` used to answer that with an UPDATE matching
  zero rows, no error, and a patched object: the panel let them in on a role
  that existed only in memory while the database had never heard of them, so
  every count came back zero. It creates the row now.
- Being turned away still says who you are and why — that message exists
  because a real staff account was once filed as a student and a silent
  bounce read as "there is no admin page".

## Shape of the app

- **Community first.** الرئيسية is a feed, not a comment list: posts carry
  media, have weight, and have a real action bar.
- Sign-in is the front door — opening the site lands on `/login`.
- Nav holds four: الرئيسية / الملخصات / الأرشيف / المحادثات. الملف used to
  hold the fourth slot and gave it up: it is reached by the picture of you in
  الرئيسية's head, which is the same one tap, and المحادثات is the only one of
  the four that can be waiting for you — so the count is where it is seen.
- **الرئيسية is a green head over white cards**; the first card is pulled up
  into its lower edge. It carries who you are, the notifications bell, and the
  tools.
- **The feed has «دفعتي / كل الدفعات».** A student's own key reads only their
  promo, so «كل الدفعات» (`/feed?all=1`) reads with the server's key and
  applies blocks itself (`lib/blocks.js`); so does reading a post's replies.
  Likes, replies and saves were already written with the server's key, so
  they work on any year's post.
- **A question asked as a post is kept as a question** (owner, 2026-10-31:
  «it has to be something for the future»). A question is a post whose kind is
  `question` and its replies are its answers, so moving one copies nothing.
  **Only staff move a post**, from its «⋯» menu (PATCH `/api/posts`); never
  its author, never a button on every post (owner, 2026-11-01: students
  turning anything into a question was not the idea). The composer stays
  منشور / ملخص; questions are asked in سؤال وجواب. The post stays in the feed,
  and its question page shows the question big, who asked it, and the answers.
- **سؤال وجواب shows every year's questions**, with «دفعتي / كل الدفعات» like
  the feed. It listed only your own year, so a question moved from another
  year's feed never appeared there. It and the question page read with the
  server's key and apply blocks, like «كل الدفعات».
- **الرئيسية carries every feature that has no other door**, live ones in
  colour and the rest dashed and marked قريبًا — a student should see the whole
  app on day one, and five fit in one row without a swipe. **Nothing may lead
  where something on the same screen already leads**: two buttons to one page
  is the thing to avoid, not an extra route. What this has already cost:
  المحاضرات (a lecture opens from its subject), نماذج 3D (a model belongs to
  the subject it explains), المحادثات (a tab in the bar), المراجعة and
  جدول الحصص (both the اليوم card).
- **اليوم says something in every state** — a due count, a calm all-clear, or
  an invitation to start — so the screen does not change shape depending on how
  much a student has answered. It is the only way into المراجعة.
- **Never print a count under a subject banner.** The banner names the
  subject; anything else is describing study material, and describing it in
  Arabic breaks the language rule.
- **Files open inside MyPromo**, never by handing the student to the Drive app.
- Six promos to begin with: PCEM1, PCEM2, DCEM1, DCEM2, DCEM3, DCEM4. Each has
  its own badge colour, shown on every post. **Six was a fact, not a rule —
  the panel can add a year.** Every year has content (owner, 2026-11-25:
  DCEM1–DCEM3 were catalogued through the panel). **The database is the only
  place to ask which years have material** — `lib/modules/` holds only the
  years catalogued before the panel existed, and judging from it once
  called three full years empty.

## النقاط

- Points are **computed, never stored**. Every total is read back from what
  already happened — posts, likes, answers, accepted answers, the review
  schedule — so no number can drift from the thing it counts and there is no
  table to keep in step.
- **Reading earns nothing.** A point is paid for something another student can
  use: a résumé, an answer, an accepted answer. A counter that rewards opening
  the app rewards the wrong thing.
- Badges state their own condition. A locked badge with a hidden condition is
  a taunt, not a goal.

## الإشعارات

- A notification is **written when the thing happens**, not worked out later
  by asking "what is new since I last looked" — that query gets slower every
  week and cannot tell you what you have already read.
- **Nobody is ever notified about their own doing.** Liking your own post
  tells you nothing you did not just do.
- Opening the screen marks them read. There is no button for that.
- **The evening push is a question about the student's own studying**, never an
  announcement (owner, 2026-12-03: «did you study today?»). `lib/evening.js`
  writes it: their name, a fact the server really has, no gendered word, the
  same words never two evenings running.
- **Never return a Capacitor plugin bare from an async function** (it answers to
  `then`, so `await` hangs): no phone was registered for push until 2026-12-03.
- Writing a notification can fail without the thing itself failing: the like
  matters, being told about it does not.

## Direction

- **What a student types picks its own direction** (`dir="auto"`), everywhere
  it is written and everywhere it is shown. Study content is French inside an
  Arabic RTL interface, so without it every French sentence ends up with its
  full stop on the wrong side.

## The + in the bar

- It is an **action, not a destination**. On الرئيسية it puts the cursor in
  the composer, on الملخصات it opens the upload — both already on the screen,
  never a second way to do the same thing. From anywhere else it goes to the
  composer.
- It was a `<div>` for a while: the biggest, brightest thing on the screen,
  doing nothing at all.

## Opening a file

- **Drive is asked once per file, ever — not once per open.** The first
  student to open a lecture gets it relayed; the file is then kept in our own
  `archive` bucket and everybody after is redirected straight to the CDN.
- **A copy is not a modification.** The Drive stays read-only and untouched;
  this is a copy of a file already shared with every student by link.
- Files over 60 MB are not kept — a 141 MB atlas would cost more in storage
  than it saves. Those keep going to Drive.
- **Never promise `Accept-Ranges` we do not have.** pdf.js asks in 256 KB
  pieces and believes the header; if the upstream ignores Range, every piece
  comes back as the whole file.
- **In fact the `archive` bucket was never created** (found 2026-11-27): the
  code asks for a 60 MB-per-file bucket, Supabase's free plan allows 50, and
  the refusal is not checked — so every file still comes from Drive. **Do not
  "fix" it on the free plan**: Supabase's free storage is 1 GB in all, about
  twenty-five scanned lectures. Keeping files belongs in R2.

## Saving a file to the phone

The soft update of 2026-11-27 (owner: shared photos «you cannot click it, you
cannot zoom it, you cannot install it»; downloaded lectures «shouldn't be
stuck in the app»).

- **No store version for this** (owner: «it's all in a shell»). The shell
  cannot save a file itself; what it does is hand the phone's browser any
  address it does not count as the app, and the browser saves.
  `lib/saveFile.js` is the only file that knows:
  - **iOS** sends anything opened in a new window to Safari
    (`createWebViewWith`), whatever `allowNavigation` says.
  - **Android** sends a navigation to Chrome only when its host is outside
    `allowNavigation`. `*.supabase.co` is allowed — but Capacitor's HostMask
    matches only hosts with the same number of labels, so Supabase's storage
    host, `<ref>.storage.supabase.co` (the same objects), is outside it.
    `?download=<name>` makes Supabase answer with an attachment under that name.
  - **Never offer an image to the share sheet inside the iOS shell**: «Save
    Image» closes the app, which never declared
    `NSPhotoLibraryAddUsageDescription`.
- **A photo in a post opens full screen** (`components/PhotoViewer.js`): the
  whole picture on black, pinch and double-tap zoom, a swipe to the post's
  next one — the gestures are `lib/useZoom.js`, shared with the plates. One
  tap opens; two are still the like.
- **A PDF in a post opens on our screen**, in Google's document viewer (it is
  not on Drive). **Held**, it offers «احفظ على الهاتف» or «احفظ في التطبيق»
  (التنزيلات, as `post:<path>`).
- **A lecture's «تنزيل» asks where**: onto the phone under a name the student
  types, or kept in the app. `/api/file/<fid>?download=<name>` sends it as an
  attachment under that name. In Android's shell it is Drive's own download
  link, under Drive's name (owner: «Drive's names are fine») — our own host is
  allowed there, so it would never reach Chrome.
- **A lecture is named by the database** (`fileOf` in `lib/catalogue.js`), the
  file only for what the database does not know: the years catalogued through
  the panel were «ملف» in the reader, «الملف» in التنزيلات.

## The reader's tools

- **Only in our own reader**, on a file kept in التنزيلات. Online reading is
  Google's preview, and nothing can be drawn on Google's pages.
- **Drawn on the page, not on its text.** Half the course is scanned, with no
  text to select, so a highlighter that needs a selection would work on one
  lecture in two. تظليل is a broad see-through marker (a stroke kept near one
  height is laid flat on its line), قلم a fine pen, each with ممحاة and تراجع;
  ملاحظة pins a note where the page is touched; الصفحات lists every page with
  what is on it.
- With a tool in hand one finger draws and two zoom; «تمّ» puts it down.
- Marks are fractions of the page, kept on the phone per file in their own
  IndexedDB (`lib/marks.js`): deleting a download keeps them.
- `PdfViewer` hands its page boxes out (`onPages`) and frees only its canvas
  from them, so what is drawn over a page survives the bitmap being freed.

## One way to read a file

- **العرض السريع only.** Google's own preview, in a frame on our screen: Google
  draws the pages and sends pictures, so a 40 MB scan starts at once.
- **Our own renderer (`PdfViewer`) was removed from online reading** on the owner's word — it had
  to fetch the whole document first and students found it slow. Do not bring
  it back there, and do not add a switch between readers.
- **A downloaded lecture is the one exception** (owner, 2026-10-28). «تنزيل» in
  the reader's bar keeps the file on the phone, in IndexedDB
  (`lib/downloads.js`), and أنا ← التنزيلات opens it in `PdfViewer` — the
  whole file is already there, so the reason it was slow is gone. One download
  button per lecture: the header's own download icon went when this came.
- **Opening the app with no connection at all is native.** The shell shows
  `native/shell/offline.html`, which is on another origin and cannot read the
  site's IndexedDB. Downloads read with no network only once the app is open;
  a cold start offline needs a store update.
- The student stays on our screen. The rule was never "no iframe", it was
  never handing them to the Drive app. If Google refuses to be framed, the
  fallback is the download, through `/api/file`.
- «تابع من حيث توقّفت» still records which lecture was opened, but no longer
  the page reached or a cover picture: only our renderer could know those.
- **The bottom bar is hidden on a file.** It used to cover the last inch of
  every lecture.

## The file viewer

- **pdf.js is loaded through `lib/pdfjs.js`, never imported directly.** 6.3
  calls `Map.prototype.getOrInsertComputed`, a proposal no browser ships yet;
  without the polyfill the document loads, the page count appears, and every
  page throws and is never drawn — which on screen is a viewer that spins for
  ever, indistinguishable from a slow network. It cost most of a day looking
  at Drive, at byte ranges, at caching, at everything except the browser
  console.
- The worker runs in its own realm and needs the polyfill too;
  `scripts/copy-pdfjs.mjs` prepends it to the copied worker.
- pdf.js needs `standardFontDataUrl` and `cMapUrl`, both served from our own
  origin. Without the first, standard fonts are substituted and the letter
  spacing collapses.
- **Rendered pages are bitmaps and must be freed.** Keeping every page drawn
  is what crashed Safari on long lectures. Only a window around the viewport
  is ever retained.
- Never measure every page before drawing. Page one is measured, drawn, and
  its shape sizes the placeholders for the rest.

## The models

- Geometry is **BodyParts3D, CC BY 4.0** — attribution, no share-alike. The
  CC BY-SA 2.1 Japan line inside the old source files is superseded by the
  database's own current licence, which permits redistribution and adaptation.
  The credit is printed on the screen the model is drawn on, not filed away
  in a settings page.
- **There are two sources, and each model says which.** BodyParts3D as the
  Database Center ships it, **CC BY 4.0**, has no muscles of mastication and no
  muscles of the face at all. **Z-Anatomy**, which is BodyParts3D with
  structures added by a medical illustrator, has every one of them — and the
  twelve cranial nerves, the lungs, 289 ligaments and the intervertebral discs.
  It is **CC BY-SA 4.0**: commercial use is fine, share-alike is not. **The
  credit line is per model** and `check:anatomy` refuses a Z-Anatomy model
  whose credit does not say CC BY-SA.
- **Never take a NonCommercial source.** Some of the AnatomyTOOL collections
  are CC BY-NC-SA. The app is going to be commercial, so those are out — not a
  judgement call, a licence.
- **Z-Anatomy is read straight out of its FBX.** `scripts/read-fbx.mjs` and
  `scripts/fbx-meshes.mjs` do it without Blender and without a 3D engine. Two
  things that file will not tell you unless you ask: a geometry is drawn around
  its own origin and where it really sits is on the Model above it, so the
  transforms have to be walked or the masseter and the temporal end up inside
  one another; and it is in centimetres where everything else here is metres.
- **Z-Anatomy ships only the left of each pair.** The right is a mirror
  modifier the FBX export did not bake, so it is made at carve time by flipping
  x — and reversing the winding, or the whole side is lit from inside.
- The two sources are the same body about a centimetre apart in z. Close
  enough to mix one day; not mixed yet, so no model draws from both.
- **A model belongs to the lecture it explains.** It opens from the subject
  and nowhere else: ANATOMIE's «الأطلس» tab, chapter by chapter, and a «3D»
  chip under each lecture that has one. That is why نماذج 3D came off
  الرئيسية, and why the four anatomy cards came off الدراسة — the owner found
  them «hanging around», each leaving the student to guess which lecture it
  answered.
- **A regional model is a named handful of structures, never the whole atlas.**
  The skull is 1.3 MB, which is less than the lecture it goes with. A student
  opening the skull pays for the skull. The whole body exists too, as its own
  screen (Le corps entier, below), one file per system, each fetched only when
  it is switched on.
- **Every structure is named in French, by hand, in `lib/anatomy/bundles.js`.**
  The source names are English. Listing them one by one is also what keeps a
  bundle honest: a region cut by coordinates quietly includes whatever else
  sat in the same box — their `skull` holds the corneas and the lacrimal
  glands.
- **Nothing in a regional model is ever made see-through.** Ghosting the rest
  of the skull to point at one bone turns the whole thing into an X-ray, and
  an X-ray of twenty-two overlapping bones is a picture of none of them. The
  bone you touched takes its colour; the others stay bone. (The body viewer —
  Le corps entier and the lessons — is the exception, on the owner's word:
  there the student sets each system's transparency, a lesson may open with a
  system thinned, the way the skull is thinned to see the orbit, and nothing is
  ever ghosted automatically around a pick.)
- **Muscles are coloured by the group they are taught in**, not one colour
  each. Twenty-six colours tell a student nothing, and « les muscles
  sous-hyoïdiens » is how the question is asked. A bundle names its groups in
  `families`; a bundle that names none, like the skull, is one colour per
  structure.
- **A muscle is read differently from a bone**: Origine, Insertion,
  Innervation, Action, Rapports. Same file, different sections.
- **A model may start with something taken off.** The platysma is a sheet
  under the skin covering the whole neck: left on, the first thing a student
  sees is a pink curtain with everything behind it. It is in the list like any
  other, marked off, one tap back.
- **One colour per bone, not per mesh.** The left and right parietal are the
  same bone and every plate in every textbook colours them the same. The list
  carries the same colours, because fourteen colours on a skull say nothing
  without the names beside them.
- **A bone shown by itself re-aims the camera at it.** Half the skull is
  buried — the sphenoid, the vomer, the ethmoid — and those are exactly the
  ones worth looking at alone. Leaving the camera where the whole head was put
  a maxilla in the corner at the size of a stamp.
- **A foramen and a process are labelled points, not pieces.** BodyParts3D is
  one mesh per whole bone; the only thing it calls a foramen in the entire
  body is in the brain. The shapes are all there at full detail — the foramen
  magnum is a real hole — so a landmark is a point on the surface with a name
  over it, the way a printed plate does it.
- **A landmark is written as a rule, not as coordinates.** `lib/anatomy/
  landmarks.js` says which direction to look: the mastoid is the lowest point
  of the temporal, the glabelle the frontmost point of the frontal. Re-cutting
  the geometry then moves the labels with the bone instead of leaving them
  hanging in the air.
- **The foramina are named outright, not found.** A two millimetre scan
  simplified for the browser closed every opening but the largest: of the
  whole skull only the foramen magnum and two pairs in the sphenoid survive as
  real holes. So a foramen's rule says where it is, and the point is snapped to
  the surface of its bone. The placement script prints how far the bone was
  from where the rule asked, and anything past a few millimetres is a guess
  that needs looking at.
- **Ask for a foramen on the face it opens through.** The ovale and the épineux
  asked for at mid-height of the greater wing snapped to the endocranial
  surface, so from under the skull — the only place you look for them — they
  faced away and were never drawn.
- **What runs through an orifice is the reason it is named.** Every one carries
  its contents: the jugular foramen gives IX, X, XI, the inferior petrosal
  sinus and the jugular bulb.
- **Choosing a landmark turns the model to face it.** Half of them are
  underneath or behind, and being left looking at the face is choosing nothing.
- **The names are off until they are asked for.** Thirty labelled points on
  the first open is somebody else's diagram, not a skull.
- **A landmark is a dot, and only the one you choose is named.** Turning the
  names on turns the points on; the name appears when you touch a dot or pick
  its row. Thirty names printed at once covers the skull with somebody else's
  diagram, and the whole point of a labelled point is that you ask it what it
  is.
- **A name goes in a column down the side with a line to the place it names**,
  the way a plate in a book sets them. A name printed where it lands covers
  the thing it is naming.
- **Choosing a bone narrows the points to that bone.** Seventeen dots at once
  is a rash; the same screen with a bone chosen is a plate.
- The dots are smaller than a thumb on purpose. Thirty at a comfortable width
  would cover the skull and overlap; the list is the target that keeps its full
  height, and the dot is the shortcut.
- **A bone can be taken off to see behind it** — the mandible over the base of
  the skull, the parietal over the temporal. The list says which are off and
  puts them back; so does إعادة الضبط.
- **A bone is divided into its parts, and colour means the same thing at both
  levels.** With no bone chosen the colours separate the bones; with one chosen
  they separate that bone's parts. Les parties de l'os temporal is an exam
  question and the atlas drew the temporal as one piece.
- **The division is approximate, and that is stated rather than hidden.** Each
  part gets an anchor written like a landmark — a direction, and the point of
  the bone furthest that way — and every triangle goes to the anchor it is
  nearest. The boundaries fall where the parts meet, not along a suture the
  geometry does not contain.
- **A part also has a reach (`pull`).** Nearest-anchor alone gave the styloid
  process, a spike the width of a pencil, as much of the temporal as the
  mastoid: territory is decided by the gap between anchors, not by the size of
  the thing.
- **Anchors are measured inside the bone's own box, not in metres.** A maxilla
  is three times as deep as it is wide, so in raw coordinates "forward and a
  little to the side" is just "forward" — and the two sides of a nearly
  symmetrical pair came out divided differently.
- **Touching a divided bone names the bone first and the part under it.** The
  part replaced the bone for a while and the bone was gone from the screen
  altogether: you could no longer touch the temporal and be told it was the
  temporal.
- **Which part was touched comes from the renderer**, through the hit face's
  material index. Working it out from the face number and the group ranges
  named the wrong part of the bone.
- A part's description is its bone's: that is where its parts are listed.
- **A model without descriptions is a picture.** What is revised is the parts,
  the articulations, the insertions and what runs through — so every structure
  carries them, in `lib/anatomy/notes.js`, and `check:anatomy` fails on one
  that does not.
- **The descriptions are written, not scraped.** Standard descriptive anatomy
  is the same in every atlas and has not moved in a century, so it is written
  here directly in French, under Terminologia Anatomica with the older French
  term in brackets where a teacher still uses it. Nothing is copied out of a
  book.
- One description per bone, not per mesh, like the colours: the left and right
  temporal have the same description.
- The sections are fixed — Parties, Reliefs, Articulations, Insertions
  musculaires, Éléments qui le traversent — and the check refuses a section
  the screen does not know how to draw.
- `scripts/carve-anatomy.mjs` cuts a bundle out of a checkout of the atlas and
  the result is committed. Nobody needs the atlas to build the app.
- `scripts/place-landmarks.mjs` turns the rules into points beside it.
- `npm run check:anatomy` reads the files the way the browser reads them. A
  wrong offset does not throw — it draws a cloud of triangles, which on a
  phone is indistinguishable from a model that never loaded.

## Which region belongs to which semester

The order the models are built in, because it is the order they are taught.

- **PCEM1 S1** — appareil locomoteur: membre supérieur and membre inférieur,
  the hand and the foot above all.
- **PCEM1 S2** — thorax et abdomen.
- **PCEM2 S1** — tête et cou, and neuroanatomie.
- **PCEM2 S2** — appareil urinaire and région uro-génitale.

## Still to build

Q&A, discussion, chat, study rooms, per-subject icons, badges students earn.

The models now cover every region of the curriculum map. What is genuinely
missing from both sources, and is not faked:

- **Female anatomy** is not in BodyParts3D or Z-Anatomy, both a male
  reference body; the uro-genital model says so on its face. It is the lesson
  L'utérus et ses annexes, from the Human Reference Atlas (below).
- **The ileum, the caecum and the rectum** are not separate meshes in
  Z-Anatomy: the gut it holds runs duodenum, jejunum, then the colon. The
  descriptions name what is absent instead of relabelling a neighbour.
- **The lateral sulcus** is a fissure, not a surface, so there is no mesh for
  it. The central, parieto-occipital and calcarine sulci are real and drawn.
- **The superior thyroid, lingual and posterior auricular arteries** are not
  in the cardiovascular file. They are named in the external carotid's
  description, because the six branches are the answer to the question.

## Where things are kept

- Content lives in **Postgres**, not in `lib/data.js`. The files under
  `lib/modules/` are history the migration reads once.
- **Read narrowly.** `subjectsOf` for a list of names, `notesOf` for الملخصات,
  the whole catalogue only where the whole catalogue is shown. PCEM2 is 906
  documents; sending those to a phone to draw nine names is how an app earns
  a reputation for being slow.
- **Every student screen reads the catalogue through `lib/catalogue.js`**,
  which reads Postgres and hands back the shape `lib/data.js` used to. Nothing
  student-facing imports `MODULES` any more. That file was why a subject added
  in the panel — a new year, DCEM1 — never appeared in the app: the panel
  wrote to the database and every screen read the file.
- The file is still the **fallback, per subject**: a module the database knows
  but holds no files for falls back to the file's copy, so a half-finished
  migration cannot blank the archive. It is loaded on demand, never imported
  at the top (see Vercel's free plan, below).
- **A year is ready when it has subjects**, not when somebody ticks `indexed`.
- What students upload goes to **Supabase Storage**, not R2. R2 is paid for
  but has no bucket name or public URL set, and a half-configured store fails
  at the moment a student is holding a photograph. `lib/storage.js` is the
  only file that knows — moving to R2 later is one file.
- **People in the same promo can read each other's profile row.** They have to
  — every screen names the author of something, and without it they all come
  back blank. The row carries an email, so the app only ever prints the name,
  or the part of the address before the @ when there is no name. Hiding the
  column properly needs a view or column grants; both break `select *`.
- **Never use `ON CONFLICT`/`upsert` against this schema.** Postgres infers a
  conflict target only from a unique CONSTRAINT, and several of ours are
  partial indexes. Look first, then insert what is missing.

## Vercel's free plan

- **MyPromo stays on Vercel's free plan** (owner, 2026-10-30: «I don't want to
  pay for Pro»). Its limit is 4 hours of function CPU over the last 30 days, and
  at the limit Vercel stops the functions for up to 30 days — which is the App
  Store and Google Play apps gone. It was at 3 h 37 min, from 375,000 calls of
  about 35 ms each: the cost is the number of calls, not any heavy page.
- **Links do not prefetch** (`components/Link.js`, which every screen imports
  instead of `next/link`): each Link in view used to fetch its page in advance,
  twelve on الرئيسية alone. Only the bottom bar's four tabs still do.
- A new call that runs on every screen, or on a timer, has to earn its place
  against that limit.
- **2026-11: Vercel nearly stopped the app**, gave a 30-day grace at three
  times the limit, and it reached 90 % of that. What was cut then:
  - **The middleware runs only on a screen.** Not on `/api/` (every route checks
    the session itself and can write the cookie back), not on any file — every
    `.glb`/`.json`/`.bin` of the anatomy viewer went through it one by one, and
    so did `robots.txt` — and not on a prefetch. On Vercel the middleware is a
    function call of its own before the page's.
  - **The bottom bar's duel count rides on the heartbeat**: `/api/me/ping`
    answers `{ waiting }` and `Heartbeat` hands it to `BottomNav` by an event.
    The bar asks on its own only on the way out of a duel. It used to ask on
    every change of screen — a second call per tap, and with the ping, over
    half of all calls.
  - **`/` is redirected in `next.config.mjs`**, which Vercel answers without a
    function. The phone apps open the site at `/`, and every launch used to pay
    the middleware and a page whose only job was to redirect.
  - **What a call costs is mostly the cold start.** On quiet hours a fifth of
    calls start a fresh server, and the routes hit first on a launch (`/`,
    `/login`, `/feed`) cost ten times what `/study` does. So nothing heavy is
    imported at the top of a module a common screen loads.
  - **The course as files is loaded only when it is read.** `lib/data.js`
    (824 KB compiled) was imported by 27 files for a badge colour or a
    subject's name, so every cold start of `/feed` and `/login` evaluated
    every lecture of every year, and four screens shipped 88 KB of it to the
    phone. The years and helpers are in `lib/data-core.js` — import from
    there. `lib/data.js` keeps the course, re-exports the helpers, and is
    reached by `await import('@/lib/data')` in the catalogue's fallback, the
    file page, the quiz index, المراجعة and `lib/daily.js`.
    `TUNISIAN_YEARS` in `data-core` lets the catalogue know a year has no
    Tunisian subjects without opening the file; a new `tn-` file for another
    year must be added there (`lib/data.js` says so in the log if not).
  - **A chat asks every 10 s, 30 s after two quiet minutes**, nothing in the
    background (it was every 4 s, always). A waiting duel re-renders every 15 s,
    then once a minute after three (it was every 5 s, always).
  - **A screen is reused for 30 s** (`staleTimes.dynamic`), so bouncing between
    two tabs does not draw both again; anything that changes a screen calls
    `router.refresh()`. Prefetched loading screens are kept 30 minutes.
  - `app/robots.js` turns crawlers away from everything behind the door.
  - Any timer that asks the server stops when the app is in the background and
    slows down when nothing is happening. Never a fixed short interval.
- **A study room's chat travels over the call** (`ChatSync` in
  `app/rooms/[id]/Room.js`): a message is saved once and sent to the others on
  the call's data channel. The server is asked for new messages once a minute
  in a call and every 10 s without one, never in the background — it was every
  4 s, about 900 calls an hour per student. «Here» in a room is a ping a
  minute (`lib/rooms.js`, seen in the last 150 s), not every half minute.

## The new home and the new 3D anatomy (2026-12-26)

- **White or black, green only on what is pressed** (owner): no green head, no
  purple. Tokens `--page`, `--tile`, `--press`, `--on-press`, `--soft`. This
  replaces the green head of the home described above.
- **Who sees what on الرئيسية** (owner; `lib/anatomy/subjects3d.js`): first years
  the limbs and the histology lab; PCEM2 the head and neck, the neuroanatomy and
  the lab; PCED2 the head and neck and the teeth, no histology; nobody else.
- **PCEM2's two 3D subjects weigh the same** (owner, 2026-12-27): two equal cards
  on الرئيسية, and a «Tête et cou | Neuroanatomie» switch at the top of the 3D
  (`subjects`/`go` in `MyPromoTrain`). Never one of them as a small chip.
- **The 3D subjects are pages of their own** in `public/anatomie3d/<id>/`, framed
  by `app/anatomie/3d/[sujet]`, which hands them `window.MyPromoTrain` (theme,
  back, Pro, price, subscribe, load, save). The 3D is free; the training is
  3 questions a day without Pro (owner, 2026-12-30; it was 10, then 3 a day), one
  count for all the subjects. Counted on the phone, per account: it
  can be got round, and progress does not follow to a new phone.
- Their files are kept a month by the phone: **a changed model needs a new file
  name**. Content not yet reviewed by a professor.
- **The exams are on 1 February 2027**, as the faculty's planning says.

## Working method

- Show pictures before HTML. Screenshots of the running app, not file dumps.
- Small steps. Stop and show after each one.
- Ask before deciding when there is more than one reasonable option.
- **Run the SQL before sending it too** — `npm run check:sql` applies both
  migrations to a real Postgres, twice, and then checks the policies by
  asking them as four different people. The mock has no row-level security,
  so until this existed the policies had never once been run.
- **Run it before sending it.** `npm run mock` stands up a Supabase in memory
  and the app can then be driven in a browser. Compiling is not testing:
  "the button does nothing" only ever shows up when you click it.

## الجدول والمحاضرة القادمة

- **The planning is the faculty's, and it is a plan, not a promise.** A PDF per
  year, read by `scripts/build-timetable.mjs` into `lib/timetable-data.json`
  (semester 1, 2026-2027). Rerun it with the next semester's PDFs; nothing else
  changes. Row borders are found on the rendered page because the cells are
  centred and run over several lines — reading the text in order puts a title on
  the neighbouring row.
- **Three promos read one file, one promo reads two**: PCEM1, PCED1 and PCEP1
  share `PCEM1-PCED1-PCEP1`; PCEP1 also has its own `PCEP1` (`FILES` in
  `lib/timetable.js`).
- **The phone never imports the data.** `lib/timetable-core.js` is logic with no
  data and is what client components import; `lib/timetable.js` holds the
  semester and is server only. Importing it from a client file ships ~190 KB to
  every student.
- **A lecture is linked only when it can be told which file it is** (two words
  in common and half of the session's own); otherwise the subject, otherwise
  nothing. A wrong chapter the night before an exam is worse than no link.
- **سؤال اليوم is gone from الرئيسية.** The owner's rule: only what students
  have studied. The card, the weekend recap and the evening reminder's question
  went with it; `lib/daily.js` and `/api/daily` remain only because old answers
  still count toward points.
- **There is no welcome tour** (owner, 2026-12-03: a leftover of the very first
  version). Do not bring one back.

## النشاط

- **Online is worked out when it is asked, never stored.** The phone sends one
  ping every four minutes while the app is in front of somebody, never two
  within a minute, and not on a change of screen (`components/Heartbeat.js`
  → `/api/me/ping`); a row seen in the last 330 s is «online». Nothing is
  written for a closed app, so nothing can go stale.
- **«Opened» is one row in `app_opens`** — a new session, or a visit after 30
  minutes away. Tracking starts the day `supabase/activity.sql` is pasted, and
  the panel says so rather than showing a low number as the whole history.
- **Screens are named from the address in one file** (`lib/activity.js`). A
  screen nobody listed is «أخرى», not dropped.
- **What a student is doing is written by the phone straight to the database**
  (owner, 2026-12-30: «it is not saying what specific things they are doing»):
  `lib/trail.js` → `saw()` in `supabase/activity-detail.sql`, one row per stay in
  `activity` (kept 60 days), never through Vercel. The heartbeat alone said
  «الرئيسية» for half of everybody, because it spoke 2.5 s after opening. A new
  study screen gets its ref in `placeOf` and its title in
  `lib/activity-names.js`; the 3D says its chapter through `MyPromoTrain.at`.
- **A chat, a profile, friends and a study room are recorded as a screen only**,
  never with whom. `/privacy` says what is kept: change both together.
- Both tables have row-level security on and no policy: only the server's
  service key reads or writes them, and only an admin sees the numbers.

## غرف خاصة

- **A private room does not exist for anybody without its link.** Not listed on
  غرف الدراسة, not counted in «يدرسون الآن», not announced to friends, and the
  room page answers anyone who is not in it as if there were nothing there. The
  link is `/rooms/join/<code>`; the code is 16 random characters, kept in
  `rooms.code`, and only people already inside are ever sent it.
- **Whoever has the link may enter, from any year** — as anybody may enter a
  public room now (see Every year together). Its pages read with the server's
  key and authorise in code — a student's own key sees only their promo.
- `rooms_read` must not ask `room_members` (whose policy asks `rooms`):
  Postgres refuses that as infinite recursion. **If `social.sql` is ever pasted
  again it puts the old policies back — paste `rooms-private.sql` after it.**
- A link survives sign-in: the middleware sends a signed-out visitor to
  `/login?next=…` for `/rooms/join/*` only, and `/auth/home` honours exactly
  that shape and nothing else.
- **Anybody in a room's call can open a file for everybody** (a student asked,
  2026-11-01): «افتح ملفًا» picks a subject — the room's own first — and a
  lecture (`/api/rooms/files`), and the call's data channel tells the others,
  whose stage opens the same file in Google's preview. The same file, not the
  same page: each phone scrolls its own. Only the host's messages are
  believed for the 3D model; a file is believed from anyone in the call. The
  one who opened it closes it for all; the others can hide it.

## The icon on an iPhone's home screen

- `app/apple-icon.png` (180×180, opaque) and the manifest icons are cut from
  the one official icon by `scripts/web-icons.mjs`. They had been a separate
  drawing with the mark 12 px low in 512. iOS fills transparency with black, so
  never ship one with an alpha channel. A phone that already added the site
  keeps the old picture until the icon is removed and added again.

## Every year together

- **Everyone can do everything with everyone** (owner, 2026-11-25, the thing
  students asked for most): medicine's, dentistry's and pharmacy's first years
  sit the same subjects, and the line between years was in the way.
  - **Friends** from any year (`/api/friends`). A friend from another year
    wears their year's badge in the list (`yearBadge` in `lib/data-core.js`).
  - **A person's page** (`/u/…`) shows anybody approved, from any year.
    Somebody who blocked you reads as nobody; somebody you blocked is shown,
    with the way to undo it.
  - **Duels** with anybody, on any subject there is: the screen offers your
    own year's, and «ردّ التحدّي» from a friend in another year brings theirs.
  - **Chat** with your own year, as before, and with **friends** from any
    other — never a stranger from another year (owner's choice).
  - **Public study rooms** are open to every year: listed your own year's
    first, another year's wearing its badge, and «مَن يدرس الآن» counts them
    all. Friends of every year are told when you open one.
- What stays with your own year: your feed and what you post into it
  («كل الدفعات» reads the rest), الترتيب, and the friends told about a post.
- **None of this is in the policies.** A student's own key still reads only
  their year's profiles and rooms, so anything that names somebody from
  another year reads with the server's key: `lib/people.js` for names by id,
  `blockedAmong` / `blockedBetween` for blocks — the server's key sees no
  restrictive policy, so it has to ask.

## الإبلاغ والحظر

- **Anything one student writes that another reads carries the «⋯» of
  `components/Flag.js`**: report it, block its author. Posts, replies,
  answers, résumés, chats, profiles and rooms have it; the next thing students
  can write gets it in the same change. Both stores require the pair (Apple
  1.2), and the reviewer looks.
- **A block hides both ways and is never announced.** Reads are kept apart by
  the restrictive policies in `supabase/blocks.sql`; anything the server
  writes with its own key — a chat message, a friend request, a duel, a
  notification — asks `lib/blocks.js` first. A blocked person who asks gets the
  same answer as asking about nobody.
- **A moderator never reads a private chat.** Reporting one copies the other
  person's last messages into the report, and that copy is what is judged.
- Acting on a report about a person suspends the account (`refused`), which
  `/waiting` never lets back in by itself; it is undone from الأعضاء.

## L'Atlas: anatomy lecture by lecture

- **Every lecture of ANATOMIE says what it is studied with**
  (`lib/anatomy/lessons.js`): a 3D scene of its part of the body, the
  drawings of the same thing, and the questions asked on it. The subject's
  «الأطلس» tab lists them by chapter with the course's own lecture numbers; a
  lecture with one carries a «3D» chip in المحاضرات. A lesson finds its
  lectures by a pattern on their titles (the database's titles, folded), so
  check a new pattern against every lecture of the year — «annexes» once sent
  «L'œil et ses annexes» to the uterus.
- **A lesson is the whole body cut down to the lecture** (`Body3D` with a
  `lesson`): the systems it needs, each opened at its own opacity, the part of
  the body it keeps (a box, by each structure's centroid, which the carve
  writes into the manifests as `c`), optionally a tighter box per system and
  which names of a system it keeps or opens without. Nothing it leaves out is
  gone: the systems panel turns it on and «الجسم كاملًا» drops the box. The
  skull and the base of the skull open the regional model instead, for their
  landmarks and bone parts.
- **Every viewer wears the same dock**: one row along the bottom, every
  button with its name under it (الأجهزة · بحث · اللوحات · اختبار · إعادة; the
  regional model: الألوان · التركيز · المعالم · القائمة · اللوحات · إعادة). A
  column of bare glyphs down the side was a puzzle and sat over the model. The
  canvas stops above the dock so the model is centred in what can be seen; the
  credit is under the dock, never cut short.
- **The lesson cards wear the lesson** — `public/anatomy/thumbs/<id>.webp`,
  rendered from the lesson itself by `scripts/lesson-thumbs.mjs` (run against
  a local build and the mock). Re-run it when a lesson's scene changes.
- **Le corps entier** (`/anatomie/corps`) is reached from the bottom of every
  Atlas tab, for revising across lectures. **It opens dressed** — skeleton and
  muscles — because the bare skeleton read as «just a skeleton».

## The body's files

- **Twelve systems** (peau, fascias, muscles, artères, veines, nerfs, lymphe,
  viscères, encéphale et moelle, articulations, insertions, squelette), about
  3,500 structures with both sides, cut from Z-Anatomy by
  `scripts/carve-body.mjs` into `public/anatomy/body/<system>.glb` —
  simplified and meshopt-compressed by gltfpack, decoded by three's own
  MeshoptDecoder. Each is fetched the first time it is switched on; the same
  files serve every lesson, so a second lesson costs nothing.
- **Insertions musculaires** are Z-Anatomy's own attachment areas — patches on
  the bone in the skeleton file, «Masseter.or» the origin, «.e1l» a piece of
  the termination — 728 of them, red for origin and blue for termination.
  Asked from a muscle they show that muscle's; asked from a bone, every muscle
  that holds on to it, with the muscles thinned. A muscle and its attachments
  are named by different hands, so they are matched on the words that name
  the muscle, not on the whole name.
- **Regions are by the bone a structure holds on to**, for what holds on to
  one (muscles, ligaments, insertions): a box per region put the hip's
  ligaments in the upper limb, because a hanging arm reaches below the hip.
  The rest go by box, trunk first, the thorax stopping at the dome of the
  diaphragm — or the liver is thoracic.
- **Each system has its own transparency.** A see-through system is blended as
  one surface (a depth-only twin per mesh draws first), inside to outside, so
  muscles at 20 % really are 20 % and the nerves under them read clearly. A tap
  goes through a system under 50 % to what is behind it. **The depth pass is
  pushed a hair back and the colour pass is strict (`LessDepth`, writing
  depth, in a fixed order)**: with an equal test, coincident surfaces — the
  auricle's overlapping skin patches, bones meeting at a suture — both passed
  and shimmered on phones as the model turned, though never on a desktop.
- **Thin structures are helped.** A tap that misses tries a ring of rays
  around the finger and takes the nearest nerve or vessel. «Suivre son trajet»
  draws a nerve or vessel above everything, so its whole course reads at once.
- **Names**: the regional bundles' names first (checked against a lecture),
  then `lib/anatomy/body-names.js` (written by hand), then the titles of
  Z-Anatomy's French definitions. The carve stops on any structure without a
  French name. The side is said as «— côté droit», which agrees with no noun.
- **Descriptions**: `notes.js` where a regional model wrote one, then
  `lib/anatomy/body-notes.js` — which gathers `lib/anatomy/notes-body/`, one
  file per system, written here — then Z-Anatomy's French definitions
  (Wikipédia, CC BY-SA, credited on screen). **Every structure has one** (the
  owner found too many without): after a re-carve, count the structures whose
  `.defs.json` entry is empty, and write the missing ones rather than ship them.
- **Landmarks (repères)**: 1,018 named points on 54 bones — tubercles,
  processes, foramina with what runs through them — from the leader lines
  Z-Anatomy draws for its labels (`scripts/carve-landmarks.mjs` →
  `reperes.json`, French names in `lib/anatomy/landmark-names.js`). The end of
  a leader that touches bone is the point; the bone's own surface says which
  way it faces. **Two faces of a joint touch**, so nearest-bone put the head of
  the radius on the ulna: a name that says whose it is («of femur», «of
  frontal bone») is believed, and `BONE_OF` names the rest. A midline bone's
  feature gets a side only when it exists on both (the sphenoid's two foramina
  ovalia, not the foramen magnum). Searched like structures; «المعالم» on a
  bone isolates it, shows its points, and steps through them one at a time
  with the chosen one named on the model.
- **Quiz 3D** in every lesson, on the lesson's structures and systems:
  «Où est-ce ?» (touch it — either side counts) or «Son nom ?» (the structure
  glows, four names from the same system and tissue). Ten questions per
  round; a finished round counts as a study day.
- To re-carve: the nine Z-Anatomy FBX files go in `../zanat/Resources/Models/FBX`
  and its 1,000 `Resources/Descriptions/French definitions` in `../zanat/fr-defs`
  (both from github.com/LluisV/Z-Anatomy, branch PC-Version); the HRA files are
  fetched and cached in `../hra` by the script itself.

## The viewer's engine (`lib/anatomy/stage.js`)

- **Smoothness was the owner's first complaint after content** («zooming is
  not smooth at all», against Visible Body's Atlas). Each system is drawn as a
  few `BatchedMesh`es, one per tissue — five draw calls for the dressed body
  where there were 760 — and the camera is `camera-controls` (MIT): inertia,
  pinch zooms to where the fingers are, a double tap flies to the point.
- **A sheet over the screen moves the picture, not the camera** — a view
  offset, slid in. It was once a camera offset in metres, worked out at the
  distance of the moment: a flight from the whole body to a foramen then left
  the bone half a metre off screen. The region chips at the top count too.
- **Framing fits what the sheets leave**, measured on the structure's own
  vertices seen from the camera's direction (a femur at a slant is a thin
  diagonal; its box is twice as big), never from straight above or below. A
  view framed is framed again when a sheet opens, until a finger moves it.
- **What is picked shows through what covers it**, faintly and only where
  covered (a second pass drawn where something is in front): a femur found
  by name under the thigh is found. Nothing around it is made see-through.
- **Coupe**: one clipping plane — sagittal, frontal or horizontal — chosen in
  الأجهزة and slid from a bar over the model. What it opens is drawn flat and
  darker from behind, so a section reads solid; taps ignore what was cut
  away. A horizontal cut names its vertebral level («Niveau T7»), takes the
  camera up and down with it, and lists what it passes through, trunk before
  the hanging arms — the owner asked to cut transversely «and see what's on
  each level».
- `?debug3d` in the address puts the stage on `window.__mpStage`; the
  screenshot scripts use it to wait until the camera rests. **Test against a
  build made with the mock's addresses**: `NEXT_PUBLIC_*` is baked into the
  build, and a plain `next build` here bakes in the real Supabase.
- On the software renderer the tests use, a frame of the dressed body takes
  about a second; a camera "still moving" there is not a phone's experience.

## L'oreille, from a scanner

- Z-Anatomy's ear was ossicles, a cochlea, a vestibule and a membrane floating
  in nothing — «just the middle and the inner ear». The lesson now opens the
  **SPL Inner Ear Atlas** (Surgical Planning Laboratory, Brigham and Women's
  Hospital): a high-resolution CT of a temporal bone, everything in it
  segmented — the bone with its mastoid cells, the cochlea, the vestibule and
  canals, the osseous spiral lamina, the round window, the ossicles and their
  two muscles, the membrane, VII and VIII in their canals, the carotid, the
  sigmoid sinus. `scripts/carve-oreille.mjs` (reads Slicer's VTK through
  `scripts/vtk.mjs`).
- **Its licence is not CC**: 3D Slicer licence part B — commercial use and
  redistribution allowed, provided the licence text travels with the data and
  a modified version says so. It does: `public/anatomy/body/LICENCE-oreille-SPL.txt`,
  linked from the credit line whenever the scanner's systems are on. Never
  use Brigham's name to promote the app; the licence forbids it.
- **The specimen was scanned in whatever pose it lay**, at its own scale. It is
  placed on the body's left ear by a similarity (rotation, one scale, shift)
  fitted by closest points on what both sources have — ossicles, membrane,
  cochlea, vestibule; nerves and vessels as weak guides. Both handednesses are
  tried; the fit prints about 1.6 mm. The right ear is the mirror.
- **The labyrinth is cut from its own anatomy**, not from Z-Anatomy's: the
  osseous spiral lamina runs up the cochlea, so the wall within 1.6 mm of it
  is the cochlea. Cut by nearness to Z-Anatomy's pieces, the whole labyrinth
  fitted as one had its cochlea turned towards their vestibule.
- Two systems, `rocher` (the bone) and `oreille` (the rest), so the bone can
  open see-through over solid ossicles. Both are `only`: listed and searched
  in the lessons that open them, not in Le corps entier. In a lesson, search
  puts the lesson's own systems first and offers a name once.

## Le diencéphale et les noyaux gris, from an MRI

- Z-Anatomy has one thalamus and one hypothalamus; the lecture is taught
  nucleus by nucleus. The lesson opens the **SPL-PNL Brain Atlas** (Brigham
  and Women's Hospital, the same Slicer licence part B as the ear, its text in
  `public/anatomy/body/LICENCE-cerveau-SPL.txt`): one healthy brain from a 3 T
  MRI — ten thalamic nuclei and the internal medullary lamina, five
  hypothalamic regions, the subthalamic nucleus, the substantia nigra, both
  pallidal segments, the accumbens, the claustrum, the hypophysis and pineal,
  the cerebellar nuclei, the ventricles, the white matter.
  `scripts/carve-cerveau.mjs`, sharing `scripts/spl-lib.mjs` with the ear.
- **Fitted on both sides.** Z-Anatomy stores one side of most of the brain
  and mirrors it at carve time; the fit mirrors it too, or half the guides
  are missing and the cortex is compared with one hemisphere (16 mm off; 3.5
  mm once mirrored).
- **Each nucleus keeps the atlas's colour** (`t` in the manifest, kind
  `atlas`, drawn over white): a thalamus in ten shades of one grey teaches
  nothing. Lightened, because the atlas's colours are dark under a studio
  light.
- Two systems, `irm` and `irm-blanche` (the white matter, opened at 12 %),
  both `only`. Z-Anatomy's brain stays in the panel.

## Le thorax au scanner (Nouakchott)

- The **Mauritanian Anatomy Laboratory Thoracic Atlas** — H. Guermazi,
  A. Moulaye Idriss, T. Yahya, Faculty of Medicine of the University of
  Nouakchott Al Aasriya, with the National Cardiovascular Centre; Open Anatomy
  Project, Slicer licence part B — is one man's thorax from a CT: five lobes,
  the airways to the segmental bronchi, heart and coronaries, great and
  pulmonary vessels, oesophagus, thoracic skeleton. Made by the students' own
  faculty, so it is credited by name on its screen.
- Its zip link is dead (404) but the viewer's unpacked files are served:
  `atlasStructure.json`, then each structure's **GeometrySelector** file
  under `models/` (the first selector is the label map, not the mesh).
- A clinical CT is in RAS millimetres, so it needs no fitting: (x, y, z) →
  (−x, z, y) × 0.001 is a rotation and keeps the winding. Its own set,
  `nouakchott` (`scripts/carve-nouakchott.mjs`), opened by the PCEM1 S2
  lesson «Le thorax au scanner». Pulmonary arteries are drawn blue and
  pulmonary veins red (kinds `pulmart`, `pulmvein`), as plates draw them.

## The female pelvis (lesson L'utérus et ses annexes)

- **A separate body, never drawn inside the male one**, and never alone in
  front of a grey pelvis again — that is what «hanging around» was. The Human
  Reference Atlas (HuBMAP, **CC BY 4.0**, after the Visible Human Female) gives
  her organs where she has them: uterus and adnexa, bladder and ureters,
  rectum, the pelvic vessels (the uterine arteries among them), her pelvis and
  the skin of her hips. `scripts/carve-feminin.mjs`.
- **Her pelvic walls and floor are Z-Anatomy's, fitted to her**: thirteen
  landmarks on both pelvises, then an affine fit on the bone surfaces (about
  4 mm apart on average once fitted). Their descriptions say so.
- **What no atlas segments is drawn between its real attachments** — the
  round, utero-ovarian, suspensory, utero-sacral and cardinal ligaments, the
  broad ligament, the vagina and the urethra — measured on her organs and
  bones, and every description says «tracé schématique».
- The Stony Brook large intestine is another body: its sigmoid colon lies over
  the uterus, so the lesson opens with it taken off. The breast and the
  placenta are no longer carved: no lecture asks for them yet.

## الرئيسية

- **«موادك» is always the student's own year.** It used to follow the year
  being browsed (the cookie الدراسة sets), so one peek at another year left
  that year's subjects on the home screen.
- **PCEM1 and PCEM2 open on two banners** (owner, 2026-12-02, on
  `design/home-banners/`): «Laboratoire d'histologie» (their own year's lab:
  the «المختبر» tab of their S1 histology) and «Anatomie 3D» (Le corps
  entier), first thing on the sheet, above «موادك». `components/FeatureBanners.js`.
  A title and a picture only — no line under the title, no button: the whole
  banner is the link. Anatomie 3D is the app's own body three times, from the
  shoulders up, skin in front, then muscles, then vessels on the skeleton
  (`public/home/`, rendered from the body viewer); nothing below the chest.
  This brings 3D back to الرئيسية as one door to the whole body, not a list
  of models: the lessons stay under their lectures.

## Les dents (dental anatomy, PCED)

- **For the dental years** (owner, 2026-11-25): PCED2's dental anatomy, and
  PCED1's dental students, who read medicine's PCEM1 ANATOMIE and find
  «Les dents» added at the end of its Atlas tab — medical students do not.
  A subject has an Atlas tab if it is ANATOMIE (by id) or its name says
  anatomie dentaire / morphologie dentaire / odontologie (`isAnatomySubject`).
- **The models are Dental Scope's** (github.com/Yoosseph/dental-scope, clone in
  `../dental-scope`): 32 permanent teeth, maxillae, mandible, gums, built on
  BodyParts3D — models **CC BY-SA 2.1 JP**, code MIT. `scripts/carve-dents.mjs`
  carves them into the set `dents` (`lib/anatomy/body.js`, DENTS), the mandible
  10° open so both arches show their biting surfaces. Under 1 MB.
- **A tooth carries its FDI number (`f`)**, said first in its name, searched
  («36»), and shown on the selected tooth with its Universel and Palmer
  numbers (`universalOf`, `palmerOf`). Teeth are coloured by group.
- **Descriptions are written** in `lib/anatomy/notes-body/dents.js`, one per
  kind of tooth, under Couronne · Racines · Canaux · Éruption plus the body's
  headings. The carve refuses a structure without one. **Not yet reviewed by a
  dentistry teacher** — that is owed.
- **The teeth in the arches are real scans** (owner, 2026-11-25: «replace the
  arch teeth»): the University of Dundee School of Dentistry's 16 permanent
  tooth types (Sketchfab, **CC BY 4.0**), downloaded to `../dundee` and
  unpacked in `../dundee/x/<name>/`. Each scan comes at its own scale and
  angle, so `scripts/dundee-teeth.mjs` fits it by shape onto Dental Scope's
  tooth in the same place — principal axes, every matching and both hands,
  then closest points — and the other side is its mirror. Fits run 0.5–1.0 mm
  (two people's teeth differ that much); past 1.2 mm the carve keeps Dental
  Scope's tooth and says so. Carve with `--dundee ../dundee`. The jaws and
  gums stay Dental Scope's; the credit line names both.
- Sketchfab hands its files only to a signed-in browser, through short-lived
  signed links (a few minutes), and throttles many requests at once: fetch
  them a few at a time.
- What is still to come, from sources already checked (all CC BY, commercial
  use allowed): Dundee's 10 primary teeth, its Carabelli and two-canal molar
  variants (downloaded, not yet used) and its full dentition; Melbourne Dental
  School's mixed-dentition mandible and bisected incisor. Every scanned-occlusion dataset found
  (Bits2Bites, Teeth3DS) is NonCommercial: Angle classes can only be
  schematic. Dundee's endodontic models are all rights reserved.
- `design/dents/` is the mock-up the owner approved; its models and three.js
  copy (21 MB) are not committed.

## Planches d'anatomie (/anatomie/planches)

- **135 drawings from Servier Medical Art (CC BY 4.0)**, picked one by one for
  normal anatomy — no disease, no drug, no molecule — in twelve systems, each
  with a French title written in `lib/anatomy/planches.js`. Servier's own
  captions are French but a word or two; the titles say what is drawn.
- The drawings carry no labels: they sit beside the 3D models the way an
  atlas page sits beside the specimen. **Each lesson lists its own plates**
  («اللوحات» in the dock) and opens them over the model; the whole collection is
  at the bottom of the Atlas tab.
- **No English-labelled figures** (OpenStax's are excellent and CC BY, but
  labelled in English): study content is French.
- `scripts/fetch-planches.mjs` writes `public/planches/<id>.webp` (1600 px) and
  a thumbnail, caching the originals in `../servier`. The credit and a link to
  the source are under every plate.

## Le laboratoire d'histologie («المختبر»)

- **The owner's idea (2026-11-26), approved on the mock-up in `design/histo/`**:
  every lecture of histologie générale says what it is studied with — real
  slides under a microscope, a tissue in 3D, a mechanism played step by step
  (ossification, hématopoïèse…). Histology subjects with a lab get a
  «المختبر» tab and a «مجهر» chip under each lecture that has one
  (`lib/histo/lab.js`, by name and year: PCEM1 and PCEP1 S1 so far).
- **The slides are GTEx's**: healthy human tissue, H&E, 39 organs, about
  25,000 slides, every one **CC BY 4.0** in the NCI Imaging Data Commons. The
  credit is on the screen.
- **The phone reads them straight from the archive.** The IDC keeps them as
  DICOM on a public Amazon bucket that answers byte ranges to any web page; a
  level of a slide is one file of JPEG tiles behind an offset table.
  `lib/histo/dicom.js` fetches the table once per level, then one range per
  tile. Nothing is copied, stored or relayed: a student zooming costs Vercel
  and Supabase nothing, and has the whole slide at every level, not a
  cut-out. `scripts/histo/slides.py` (Python: `idc-index`, `pydicom`) writes
  `lib/histo/slides.json`, where each level's table and tiles start.
- **Open a slide at ×10 or wider.** Every tile is a request to Amazon, from
  wherever the student is; a field opened at ×40 is thirty-odd of them before
  it is sharp.
- **A name points at a place chosen by looking**, in the slide's own
  full-resolution pixels: the field was fetched and gridded, and the point put
  on the cells. Moving a name means looking again.
- **Every word is the course's.** The PCEM1 poly «Les tissus fondamentaux du
  corps» and the lecture «Les épithéliums»; for what lies under an epithelium
  in an organ, the PCEM2 lecture of that organ (Dr Chakroun's «Le système
  digestif», «La peau et ses annexes»). A name the course does not describe
  has no description rather than one written from elsewhere.
- **Names in a column down the side, a line to the place**, as in anatomy.
  The line is light over dark, so it reads on any stain. Choosing a name
  brings its place into the part of the screen the sheet leaves free.
- The microscope is OpenSeadragon (BSD), imported on that screen only. The
  bottom bar is hidden there, as on the anatomy viewer.
- No open collection has sections of bone, cartilage or marrow, nor any
  animated mechanism: those are drawn by us, from the course. Michigan's,
  VCU's and Allen Cell's material is NonCommercial — out.
- **Histologie spéciale (PCEM2) is a lab per system** (owner, 2026-11-28: the
  first prototype «was good as a prototype» but «not like an actual lab» — it
  «needs to be interactive as fuck»). `components/SystemLab.js`: the organ in
  3D and every structure a door to the level under it — for L'appareil
  urinaire: rein → néphron → corpuscule → barrière de filtration, and
  l'urothélium — a turret of levels along the top (×1, ×40, ×400, ×20 000),
  diving flies into the structure and opens the next scene coming out of it.
  Touching a structure names it with the course's sentences and its page;
  «الآليات» plays a mechanism step by step in its scene (contre-courant, rénine
  et macula densa, barrière, ADH, vascularisation, urothélium vide/plein with
  a slider), «اختبار» asks where a structure is.
- **The polycopié is the source, not the depot** (owner: «the polycopiés are
  where the dense material is»). PCEM2's is Pr Nozha Chakroun's seven numbered
  lectures. Every sentence in `lib/histo/systems/<system>.js` is hers, copied,
  with its page; histophysiology the course teaches (rénine, EPO, vitamine D3,
  ADH, aldostérone) is in it — it is the exam. Mechanisms are her sentences
  one per step, never a paraphrase.
- **The scenes are drawn in code** (`lib/histo/scenes/<system>.js`, three.js,
  engine `lib/histo/lab3d.js`): no open atlas has a kidney cut open with its
  pyramids, a nephron by segments or a barrier in three layers. Schematic, and
  the credit line says so. A part is registered with `kit.mat`/`kit.add`; its
  name floats at an anchor; a sheet open slides the picture up (a view
  offset), as in the anatomy viewer.
- **A level can be drawn in several versions** (`variants`): the digestive
  wall is one scene shown as œsophage, estomac, intestin grêle or côlon, because
  the course teaches the same five tunics and what each segment changes. A
  part says what it adds in a segment (`v`) and where it exists (`only`); a
  dive or a mechanism can name the segment it opens.
- Built so far: L'appareil urinaire, L'appareil digestif (tube, paroi,
  glande fundique, villosité) and Le système respiratoire (arbre, paroi in
  trachée/bronche/bronchiole, épithélium and its escalator, acinus and its two
  circulations, septum and the air-blood barrier), and Les glandes annexes
  (organs, salivary acini, hepatic lobule, hepatocyte at its sinusoid,
  pancreas with an islet), and La peau et ses annexes (skin block, epidermis,
  pilosebaceous unit, sweat glands, mammary gland through the stages of
  life — a mechanism whose steps walk the variants), and Le système lymphoïde
  (organs in a body, follicle, thymic lobule, lymph node, spleen), and Les
  glandes endocrines (hypothalamo-pituitary axis, anterior lobe, thyroid at
  rest and overactive, parathyroid and bone, adrenal): all seven systems of
  PCEM2's polycopié. A mechanism's slider may start where it says
  (`slider.start`): the blood sugar starts normal. A see-through shell (the
  lungs) lets a tap through to what is solid inside it. Shared builders are in
  `lib/histo/scenes/common.js`.
- **How the lab reads** (owner, 2026-11-29, after testing on his phone):
  - Opening a level, the model sways by itself for a few seconds and every
    structure is named in a column at the side with a line and a dot to it,
    like a plate. It turns in every direction.
  - Touching a structure makes it glow and everything else see-through, so
    what was touched is unmistakable.
  - Panels open at the side, never over the bottom; the model slides to the
    other side and the names gather there.
  - A mechanism plays the moment it opens: each step's sentence is written
    out as you read, its structure named with its line while the rest fades,
    then the next step follows on its own — pause, back, forward, restart.
- No TP slide list exists (exams are not only MCQs); slides are for
  knowledge, and TPs may start this year.
- **The microscope chapter «Les épithéliums» is out of the lab** (owner,
  2026-12-03); «Les épithéliums en 3D» is the one that stays. Do not bring the
  slides back as a chapter. What is written above about slides describes code
  still in the repository (`Microscope.js`, `dicom.js`) that no card opens.
- **Le tissu osseux** (2026-12-03) is copied from the «Polycopié d'histologie
  P1», pp. 33–45: seven levels from the whole bone to both ossifications. A part
  taken from another lecture names it in `src`.
- **The lab asks to turn the phone at every opening**, to everybody; «تابع
  عموديًا» lasts until the student leaves and is never remembered.
- Sideways, the panel's height is worked out from the screen (`.hl-side`): a
  percentage did not hold it, and the play buttons left the screen.

## The home screen in the Pro page's style (owner, 2026-12-03)

- The owner finds `/pro` beautiful and wants its look through the whole app,
  **الرئيسية first as the test**: deep green head, one white card, pastel cards
  with cut-out pictures, orange for the one button.
- **The program is one an AI makes** (owner, 2026-12-03), and that is true:
  Claude graded every first-semester lecture by how much work it needs
  (`lib/plan-weights.json`), and `lib/plan-core.js` lays the plan out from
  that and the student's answers. A new semester's lectures must be graded too.
  The teaser (`app/plan/Offer.js`) shows the first days of a real one. Home's
  schedule card button opens it, never «continue reading».
- **Pro's explanations are sold as «QCM justifié»**, never «Justification».
- It has everything, the schedule first: `app/feed/Today.js` mixes the
  faculty's lectures with the student's own برنامج المراجعة sessions, which
  `Planner.js` leaves on the phone (`mp-plan-days`, removed on sign-out) so the
  home screen asks the server for nothing more. This replaces the banners
  above and the old «nothing may lead where…» row of tools.
- **The days left before the exams are blurred under an eye** until touched:
  many students would rather not know. Blurred again at every opening.
- «جديد» sits above Flashcards and «Pro» above what is paid, on الرئيسية.
- **Each year sees its own pictures**: bone and the arm in first year, the
  kidney and the whole head and neck in PCEM2 (`scripts/body-picture.mjs`, a
  picture never cut off). PCED1 and PCEP1 study medicine's first year and get
  its two cards; **PCED2 gets one, Anatomie dentaire, free** — no histology.
- **Anatomie 3D opens on what the year is taught** (owner, 2026-12-03;
  `lib/anatomy/program.js`): the limbs in first year, the head and neck in
  second, the trunk and pelvis from March. Its systems (Myologie, Ostéologie,
  Angiologie, Neurologie…) are a row over the model, its lessons a button in the
  dock, «Corps entier» one tap away. The Atlas tab's own door still opens the
  whole body (`?entier=1`).
- **Every back arrow is `BackButton`**: it returns to the screen the student came
  from, never a fixed parent — a link up landed on الدراسة from the flashcards.
  A subject keeps its tab in its address and its open chapter for the session.
- **The histology lab opens for everybody and is locked inside**
  (`components/LabGate.js`): a student without Pro gets the model whole, all its
  levels, and the list of mechanisms; **the names are what is locked** — blurred,
  with a lock. No panel is open beside the model at first. Without Pro, «Pro»
  sits on the top edge of every system's card, as on الرئيسية; the cards'
  pictures have no background.
- **A deck is named by what is in it, never by its file** (owner, 2026-12-03):
  `lib/deck-names.json`, made by `scripts/cards/names.mjs`. Copies of one
  polycopié are held. **Biochemistry is one deck per topic** (PCEM1, PCEM2;
  rewritten 2026-12-03). Its lectures are mostly scans, so the answers are
  checked word by word (`words` in the deck). One lecture file holds one deck:
  two years sharing a file share its deck, or the second import overwrites it.
- **«اصنع برنامجك» without Pro shows the student's own day** (`app/plan/Offer.js`),
  what it does for them, and اشترك.
- **No flashcards for anatomy in first and second year, nor PCEM2's physiology**
  (too few; owner, 2026-12-03). They wait in `data/cards/held/`, which the import
  does not read.
- **«Feuille de réponses»** is said in French in both interfaces.
- **PCEM2 students also have PCEM1's lab**, below their own.

## MyPromo Pro (owner, 2026-12-03)

- **Only what is new is paid.** Everything free stays free. Pro is the
  Justification on every MCQ (free sees its first two lines, the rest blurred —
  the words never leave the server), the histology lab, the mock exams and the
  study planner. Staff see all of it, to check it.
- **Three lengths: 1, 3 or 5 months** (owner, 2026-12-27), the same features in
  each. Prices are `PLANS` in `lib/pro.js`; staff approve the months that were paid.
- **200 MRU a month**, sent to 33063008 by Bankily, Masrvi or Sedad
  (`lib/pro.js`). The student uploads the receipt on `/pro`; it goes to the
  private bucket `receipts`; اللوحة ← الاشتراكات shows it big and «افتح Pro
  لشهر» adds a month from the end of the one already paid, or refuses with a
  reason the student is shown. Pro ends by itself.
- **Pro is never a column on `profiles`**: a student may update their own row.
  `pro`, `pro_requests`, `explanations`, `exam_attempts` and `plans` have RLS
  on and no policy (`supabase/pro.sql`); only the server's key reads them.
- A lock says «يتطلّب MyPromo Pro» and «اشترك» opens `/pro` in the phone's
  browser (the owner accepted the store risk). `/pro` survives the sign-in
  there (middleware, `/auth/home`).
- The payment logos are drawn stand-ins until the owner sends the real ones.

## امتحان تجريبي

- **Only questions past exams asked** — never one written here (owner,
  2026-12-03), papers whose key Claude worked out included. 45, 60 or 75
  questions, always 1h30, the booklet and a pull-up sheet of circles.
- Chapters get places by how often exams asked them; inside a chapter a
  question asked year after year is likelier. Weighted, so no two papers are
  the same paper (`lib/exam.js`).
- **The answer sheet follows the finger** (owner, 2026-12-03): its green head
  stays up at the bottom, big; pulled up, pushed down from the head or from the
  paper at its top (`Drawer` in `components/Exam.js`).

## برنامج المراجعة

- **The plan is never stored.** `plans` keeps what the student said and did —
  answers, where they are in each lecture, what they finished, what they moved
  — and `lib/plan-core.js` lays it out on the phone every time, from today, so
  a missed evening moves the rest along.
- Learn a lecture, its QCM two days later, a second round in the time left, a
  mock exam of each subject in the last five days. A plan that does not fit
  says how much is left over rather than cramming.
- The exams are on **1 February 2027** (`EXAM_DATE`); the plan is the first
  semester's subjects. Change both for the next session.
- No reminders yet: a reminder is a timer on the server, and the free plan
  cannot afford one per student.

## Les dents une à une (the dental years)

- **Dental students' verdict on the first teeth (2026-12-04): «put there
  without reading the material».** Every tooth is sized from **the table
  under it in the course** («Nomenclature des dents permanentes»: HT, HC,
  ⊕GØMoD, ⊕GØVoL, at scale 1 in centimetres), `SIZE` in
  `scripts/carve-dents.mjs`. **The course is not Wheeler**, and once it was
  assumed to be: its upper central is 9 mm against a 6 mm lateral (Wheeler
  8.5 and 6.5), its lower lateral 6 against a 5 mm central, its lower first
  premolar thinner than the second («en série ascendante»). It has no table
  for 17, 18 and 38; those three are Wheeler's. Never size a tooth from the
  scan alone, and never from a textbook when the course has a number.
- **One tooth on screen is the course's size in all three directions**
  (width, thickness, whole height: the canine is the longest, 27 mm). **In the
  arches only the crowns are**: the course's root lengths came out through
  Dental Scope's thin bone, so each tooth keeps the height that was checked
  to fit (`FIT`). Look at the arch from the front after any change of size:
  a root through the gum is the first thing a dental student sees.
- **Each lower tooth sits on its own socket** in Dental Scope's mandible.
  Laid edge to edge from the midline, they left an empty socket between each
  pair, which students read as «a missing premolar». The lower canine and
  lateral incisor are set in (`INSET`, `BEND`), or their roots show through
  the bone.
- **Every kind of tooth is its own model**, four times life size
  (`lib/anatomy/teeth.js`, `scripts/carve-dent-atlas.mjs`, the regional
  viewer): the Dundee scan turned the way the course's plates draw it —
  vestibular face to you, crown down for an upper tooth, up for a lower one.
  Its surface is divided into faces (an incisor, a canine) or cusps (a
  premolar, a molar) and roots; every relief the course names is a point,
  placed by a rule in the tooth's own terms (mesial, vestibular, height on the
  crown). Run `carve-dents.mjs` first: it writes the frames the atlas reads.
- **A tooth opens with every part coloured and named, an arrow to each**
  (owner, 2026-12-04) — the one exception to «names are off until asked».
  «المعالم» names the reliefs facing you the same way. «اعزل» on a tooth in
  the arches opens this same view; the right side is the left's mirror.
- **The terms are the course's** (Ghorbel, Agtouzi): versants, arête,
  crêtes et fossettes marginales, sillon de coalescence, sillon d'échappement
  des aliments, tronc radiculaire. An upper tooth's inner face is palatine.
- **The collet is not in the scan** (enamel and cementum are one surface): it
  is the book's crown height, and its description says so.
- A relief is described once, by its name (`lib/anatomy/notes-teeth.js`),
  for every tooth that has it; the tooth itself by `notes-body/dents.js`.
- A model of one structure colours its parts straight away (Model3D).
- The teeth are kept out of the search index: «Apex» sixteen times would bury
  the medical answers.

## The anatomy stage is white

- **Owner, 2026-12-04: white for all anatomy, medical students' too.** The
  dark green stage is gone from every lesson, Le corps entier, the teeth and a
  study room's model. What sits on the stage turns dark; the dock and the
  glass panels keep their dark glass. `build-dark-css.mjs` leaves
  `.m3d-page` and `.rm-stage` alone, so it stays white in dark mode.

## The 3D training: colour, and the small Pro window (owner, 2026-12-27)

- **Every chapter has its own colour** (`HUE` in the three `index.html`): its
  card, its questions' background, its result. Never purple. Buttons and right
  answers stay green. This is the training's own exception to «grey tiles».
- **A lock never shows the price.** What asks for Pro is a small window over
  the screen the student is on: «Il te faut un abonnement Pro», what Pro gives
  their year (`proGives` in `lib/anatomy/subjects3d.js`), «S’abonner à Pro».
  The price is on `/pro`.
- **The training comes up while studying, gently**: «Question éclair» in a
  structure's card, a prompt after a few structures that leaves by itself and
  comes less often when ignored, and one at the end of a chapter.
- The three pages share this code: change all three the same way.

## Lectures open the new 3D (owner, 2026-12-29)

- **A lecture's «3D» chip and the «الأطلس» tab open the new 3D at the
  lecture's own chapter** (`lib/anatomy/chapters3d.js`), and so does an old
  lesson's address. The old viewer is only for what the new one does not have:
  thorax, abdomen, the urinary and genital apparatus, the teeth, Le corps
  entier. Check a changed pattern against every live lecture title.
- **The new 3D never prepares a shader while the page waits for it.** The ear
  and the eye froze phones: `lean` cuts a tissue's program down to what that
  tissue needs, `prep` compiles beside the page, `trim` gives back the memory
  of chapters left behind, and a lost graphics context comes back by itself.
  A new kind of material goes through `prep` too.

## Zooming the 3D (2026-12-31)

- **The names lie over the canvas**, so a finger or a wheel that lands on one
  never reaches it. A finger is handed to the canvas and *captured* by it: one
  whose lift was missed stayed counted, and every later drag was half a pinch
  that turned nothing. The wheel is read on the whole stage, and Ctrl+wheel (a
  laptop's pinch) never zooms the browser's page.
- **The canvas is not resized at each pause.** It goes back to full sharpness
  0.9 s after the last movement; each resize gives back and asks again for all
  its memory. A frame that was not drawn is not a slow frame (`pace`).
- A big screen is drawn at 2.8 million points at most; graphics lost once are
  drawn lighter for the session.
