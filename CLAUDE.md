# El Archivo — project guide

The **reading room** of LeandroOS's knowledge organ. Single-file C3 PWA (copied from
`~/Projects/app-shell`, slots filled). Vision + design constraints:
`~/Downloads/leandro-os-prototype/EL-ARCHIVO-PLAN.md` (the archivero's gap list: `ARCHIVERO-GAPS.md`, same folder) — read it before adding features.

## Architecture (hybrid storage — the one C3 deviation, deliberate)
- **Corpus** = markdown notes in the **private repo `leandrogn10-ctrl/archivo-corpus`**
  (schema in its README). Pulled read-only via the GitHub contents API using the sync PAT
  (**token needs `gist` + `repo` scopes** — plain gist tokens can't see the private repo).
- **App state** = standard C3 gist sync, untouched shell plumbing. `looksLikeMyState`
  requires `s.corpus.repo`.
- **The corpus cache lives in its OWN IndexedDB store (`archivo-corpus-cache`, key
  `archivo.corpus.v1`), never inside `state`** — note content must never reach the app-state
  gist. Don't "simplify" this. (Was localStorage until Jul 2026: the corpus outgrew the ~5MB
  quota, every cache write threw, and each open re-pulled ~1k fichas off a fossilized cache.)
- **That cache is best-effort until Chrome says otherwise, and Chrome says no to a plain tab.**
  `navigator.storage.persist()` returns a BOOLEAN and grants durability on heuristics (installed
  app / bookmarked / high engagement). Aug 15 it was refused, Chrome evicted the entire
  IndexedDB, and the leveldb came back virgin (MANIFEST-000001) — 3,179 fichas cold-pulled with
  nothing on screen to explain why. `probeStorageDurability()` now reads the verdict and settings
  prints it — the readout only says whether the grant landed, it can't cause it. Chrome's three
  documented heuristics are engagement, installed, and bookmarked. **El marcador NO sirve en este
  perfil, probado el 15-ago:** marcador puesto 13:43:56 → la app arrancó 13:44:04 (el IDB se
  tocó, o sea `persist()` volvió a preguntar) → Preferences se escribió 13:44:29, 33s DESPUÉS, y
  `durable_storage` seguía nombrando sólo a chatgpt.com. La hipótesis (no confirmada en fuentes
  de Chromium) es que la heurística del marcador sólo aplica a perfiles con poquísimos
  marcadores; éste tiene 72. Engagement iba en 43.8 con tope de ~5 puntos/día y el umbral no
  está documentado. **INSTALAR SÍ FUNCIONÓ: `durable_storage` concedió el origen a las 13:59:41
  del 15-ago, minutos después de instalarla.** No la desinstales — es la única palanca que
  resultó, y el diálogo de desinstalar trae una casilla «borrar datos» que se llevaría la caché
  entera. Instalada no te quita la pestaña normal: la URL se sigue abriendo como siempre.
  El sondeo se repite al ABRIR settings, no sólo en el arranque: la concesión llegó 5 segundos
  después de que el panel pintara «DESECHABLE» y el renglón se quedó mintiendo hasta la
  siguiente recarga — un readout de una sola foto envejece en silencio. Never restore the old
  `.catch(() => {})` form: it threw the answer away, so refused and granted looked identical
  from inside the app for 12 days.
- **The icons are 192 + 512 because Chrome won't offer «install» below that.** The escudo used to
  be painted only at 180 (apple-touch-icon's size), which quietly made the app non-installable
  and closed off one of those heuristics. `pintarEscudo(familia, lado)` still DESIGNS in a
  180 space and scales; `repintar()` rebuilds favicon + apple-touch + the whole manifest, so the
  installed icon is the Fraunces one and not the fallback serif. Don't drop a size from `ICONOS`.
  **El manifiesto `blob:` generado en runtime SÍ le sirve a Chrome para instalar** (probado el
  15-ago: instaló). No hace falta migrar a un `manifest.webmanifest` estático con ficheros de
  icono — era la sospecha obvia cuando no aparecía «instalar», y era falsa: faltaban las medidas.
- This app **reads** — with ONE exception: **veto-pass micro-writes** (`setSensitivity`-style
  human verdicts: single frontmatter fields, contents-API PUT, sha-guarded, commit message
  `veto: …`). The app never generates or edits note *content*; that's the sweep's job or git.

## Identity — Archivo General de la Nación, V2 «El Canto» (en vivo desde Ago 5 2026)
**Fraunces** carries every piece of content (opsz pinned to 14 in the wordmark so it reads
printed, not editorial); **Geist** carries the chrome at three sizes (15/13/11) and one
tracking; **Special Elite** is stamps ONLY — never chrome. **No monospace anywhere.**
UNA sola sala: the old `folio` (manila light) theme was retired and `migrate()` deletes
`settings.theme` at schema 6. The hour drives the panorama's light, not the room.
Palette: the room CITES LeandroOS's 39-colour city ramp, published as `--p0…--p38` by
`publishPalette()` and aliased in `SLOT:APP-THEME` — **every alias cites, nothing copies a
hex**, and each `var(--pN)` carries a literal fallback because CSS resolves before JS runs.
Sello rojo (#c8553d = p38) stays the only loud voice. Don't reuse other apps' palettes.

**Los prototipos y los documentos de diseño (`identity-pitches/`, `REDESIGN.md`,
`PORT-V2-PLAN.md`, `prototype-v2.html`) NO viven en este repo**: su corpus de muestra usa
títulos reales del archivo y este repo es PÚBLICO. Están en local, en la rama
`v2-canto-fase1`. Si vuelven, que sea con datos inventados.

## Domain code map (all in index.html, below the shell plumbing)
- `pullCorpus()` — tree API for the file list + shas, then **GraphQL** blob batches of 150
  (`fetchNotesBatch`); a batch costs **1 rate-limit point**, so a cold pull of ~3,180 fichas is
  ~22 requests instead of ~3,180 contents-API calls. Batch size is bound by GitHub's ~10s query
  timeout, not by quota (measured: 200 blobs 4.6s, 400 blobs 9.9s). `fetchNotesBatchREST` is the
  fallback for a token GraphQL rejects — it fires once, on the first batch only, and the route
  that actually SERVED is recorded in `corpus.route` and printed in settings. Not the tarball
  endpoint: it 302s to codeload.github.com, whose CORS header names render.githubusercontent.com
  only. Fichas live in a folder (`f.path.includes('/')`), `textos/` excluded
- `parseFrontmatter/parseNote` — the README-defined YAML subset only (no nesting)
- `mdRender/mdInline` — hand-rolled markdown; **escape HTML first**, then transform;
  `[[wikilinks]]` resolve against corpus slugs (filename sans .md, must stay unique)
- `renderDrawers/renderView` — catalogue (cards grouped by folder) vs folio (reader +
  backlinks scan); `view` is the tiny router
- Search: `/` focuses, title(10)>tags(5)>body(1) scoring — the F14 seed. `searchNotesScored`
  is the ranker; `searchNotes` is the names-only wrapper. **Each token is IDF-weighted** (relative
  to the rarest token), so filler ("in", "past") can't outrank the one word that means something.
- **La consulta's expansion** (`askExpand`): before retrieval, Haiku reads the question against the
  corpus's OWN tag roster (tags used ≥2×) and names instances of its concepts — keyword search
  can't know an org is an "NGO" when its fichas never say so. Tags not in the roster are DROPPED
  (the model suggests, never invents); the rest go to the ranker at `ASK_EXPAND_WEIGHT`, and the
  literal question's top `ASK_EXPAND_RESERVED` hits keep their seats. ~10–12s on the Max helper's
  `/claude/json` (measured 22-sep) — don't shorten `ASK_EXPAND_TIMEOUT` below that or it silently
  never runs. Every answer carries a `búsqueda ampliada:` line, including «no corrió — why».
  `node test-consulta.js` pins it on a synthetic corpus (this repo is public) with re-planted controls.
- **El Taller** (`/* EL TALLER` in index.html; the lens tower beside `clases`) — every piece he has written, its copies grouped,
  and its old drafts side by side. Google Docs stays the editor; nothing here calls a model. The night's `taller.py` (archivero)
  writes `taller.json` (the shelf) and `borradores/<doc>/<when>.txt` (one draft each, `.txt` because every `.md` in a folder is
  pulled as a ficha). `pullCorpus` carries the shelf by its blob sha; a failed fetch keeps the old one and says so. Drafts are
  fetched when a piece opens. Modes `taller` and `pieza` have their own keys (`pzTecla`, asked BEFORE the street walk, or ←/→ would
  leave the piece). A piece is found by ANY of its Doc ids (`pzPorDoc`): the one that heads it changes when a copy is edited.
  Seams: the ficha's plate, the class page, Hoy, and `?pieza=<docId>`. `state.tallerFuera` = Docs he took off the shelf.
  `node test-taller.js` pins the comparison engine (between the `PZ:MOTOR` marks) on invented text, with re-planted defects.
- **El Cuaderno** (`/* EL CUADERNO`, mode `cuaderno`, beside the shelf) — the lines he wants to keep: ones that occur to him, and
  ones he cut from a piece («guardar»). One box: typing searches his lines and every sentence and cut of every draft, ↵ saves.
  One file per line, `cuaderno/<id>.txt` in the corpus (never `.md`: a line is not a ficha), so two devices never write the same
  file. Every change goes to localStorage first (`LN_PEND`) and is sent when GitHub answers; `lnFundir` is what keeps a line just
  saved, or just removed, from flickering back when the tree was read a moment too early. Drafts are fetched whole once
  (IndexedDB) and then only the new ones. «Ya está en…» is computed by the night's `taller.py` (`uses`), so it is a day late.
  No model ever reads or edits a line. The city writes the same format («…, línea» in its quick capture, phone included):
  a change to `lnLeer`/`lnArchivo` must be made in `_lineFile` there too. Pinned in `test-taller.js` (`LN:MOTOR`).
- **Lo que te dijeron** (`/* LO QUE TE DIJERON`, mode `comentarios`, and the third way to read a piece, key `m`) — other people's
  comments on his writing. Two sources: `comentarios.json` (his Google Docs' margins, written at night by `taller.py`, read-only
  here) and `comentarios/<id>.txt` (what he was told in class, by email or on paper, noted on the piece's page). The notes travel
  through El Cuaderno's queue: `LN_CAJON` gives each drawer its own localStorage key, on purpose, so an old tab never uploads a
  comment as a line. «Por atender» = open, passage not changed, and from the last year; older ones are never hidden, only not
  counted. No model reads, sums up or scores any of it. Pinned in `test-taller.js` (`CM:MOTOR`), on invented text.
- **Las carpetas** (`/* LAS CARPETAS`, modes `carpetas` / `carpeta`) — pieces gathered to be sent somewhere: an application, a workshop
  portfolio. One folder = `carpetas/<id>.txt` in the corpus, through El Cuaderno's queue (its upload waits 2.5s after the last key, since
  each upload is a commit). A folder points at pieces and follows their newest whole version until he says «ya la envié», then keeps the
  exact ones he sent. `cpHoja` decides every paragraph ONCE and both the page preview and the .docx read it, so the page count is about
  the file he gets: 54 of 54 agreed with LibreOffice on 30-dic (22 real pieces in two formats, ten mixed folders). No print-to-PDF on purpose: Chrome can add
  the page's address to every sheet; Google Docs stays the editor and makes the PDF. Lost, and said on the page: centring, images,
  extra blank lines (Google's markdown does not carry them). Pinned in `test-taller.js` (`CP:MOTOR`).
- **Escuchar** (`/* ESCUCHAR`, the fourth way to read a piece: `PZ.modo` `oido`, key `e`) — the piece read aloud phrase by phrase, and
  one key (`x`) for what sounds wrong. A mark is one of HIS comments (`comentarios/<id>.txt` with `pasaje` and `oido: 1`): it waits under
  «Por atender», and it is never counted as a reader. Only voices with `localService`: Chrome's «Google» voices send the text to
  Google, and there are poems here. A verse is a phrase; «De corrido» joins the stanza, to hear the line breaks against the sentence.
  The text is the newest whole version, or one he pastes (never saved). Meant to keep reading while he fixes the Doc in
  another tab (not proven: the test tab never went hidden). The
  Browser pane has no voice (each phrase «ends» in 0 ms), so check the voice itself in real Chrome with `volume = 0`. Rejected on
  30-dic after measuring on his writing: automatic warnings. Doubled words were mostly correct English or on purpose, and a number «without a source» often had it one sentence away.
  Pinned in `test-taller.js` (`OD:MOTOR`).
- **Lo que te piden** (`/* LO QUE TE PIDEN`, `PZ.modo` `pide`, key `p`) — what was asked, next to what he wrote. He pastes application
  questions into his Doc with their limit («250 words or fewer») and answers below, and Google Docs counts the question too: here each
  question shows its answer alone against its limit. The rest he pastes: `consignas/<id>.txt`, verbatim, one line per thing asked, and
  HE ticks it; nothing here says whether he complied. Measured 30-dic on his real Docs: of 17 answers within 5 words of their limit,
  14 land exactly on it, and the one count he had typed off the limit (53) matches, so `qpCuenta` counts as Google does; keep it so.
  Two tries under one question are not added up (the last one counts); a paragraph he taps does not count (per browser). Page limits are
  shown and never judged. The whole paper is never «over» when only its heading, notes and sources put it there. Known limits: an
  assignment has to wait for the piece (a new Doc opens from the shelf's strip on his Mac); Canvas prompts are not fetched.
  Pinned in `test-taller.js` (`QP:MOTOR`).
- **Lo que repites** (`/* LO QUE REPITES`, `PZ.modo` `repite`, key `r`, poems and stories only) — the words of this piece that already
  sit in three or more of the others, or three times here, and the lines where. It is a count and never a reproach: a word he says is on
  purpose goes quiet everywhere (`archivo.repite.deja`, per browser). Measured 30-dic: a handful of words come back in over a third of his
  poems and stories, while in his papers what repeats is the topic, so papers do not get it. A poem inside a compilation is not a return
  (`rpUnicos` drops lines already seen); pieces are counted, not times, so a refrain does not win. Only each piece's latest version is
  read. `rpRaiz` groups by spelling (star/stare apart, die/died not joined): what is shown is always his own word. Pinned in
  `test-taller.js` (`RP:MOTOR`).
- **La de ahora** (`/* LA DE AHORA`, `AH:MOTOR`) — a Doc's text as it stands this minute, without waiting for the night run. The page
  asks the helper on his Mac (`POST /taller/ahora`, narrow token), which runs the archivero's `ahora.py`: read-only, one Doc at a time,
  never one in Privado. The text goes where the pasted one goes (`OD.pegado`, plus `doc` and `visto`), so all the ways to read a piece
  use it, and it is never stored: drafts are still saved only by the night run. On the phone, or with the Mac asleep, the page says so
  and opens the paste box. The shelf's strip «Lo que tocaste estos días» lists Docs from the last days that are not here as they stand
  (at most one question every 10 min; silent without the Mac). A Doc the shelf does not have opens as a piece with `nueva`: only its
  name, date and kind are kept (`archivo.taller.nuevas`, per browser), and it stops being new by itself once the night run shelves
  that Doc, under the same id. The night run skips scraps and what it does not judge his writing, so some never arrive and stay new
  until he removes them. A wait belongs to ONE piece (`AH.trae` is an id): as a plain flag, the piece he moved to said «trayéndola»
  forever. Compare a Doc with its `mod` as well as its last draft, or a change that left no new version shows for ever.
  Pinned in `test-taller.js` (`AH:MOTOR`); the Mac's half in the archivero's `test_ahora.py` and the helper's `test_taller_ahora.py`.
- **Research mode** (Max path only): the desk sends `tools:'corpus'`; the helper gives the model READ-ONLY
  Grep/Glob/Read over `~/Projects/archivo-corpus` (textos/ included) in a `--restricted` sandbox — its canary is
  `~/.leandro-os/test_archivero_sandbox.py`, re-run it after any Claude Code upgrade. The seeded fichas stay (the
  quality floor); `ASK_CORPUS_SYSTEM` rides ONLY the Max call (the API path has no tools). The seed header carries
  `texto:` — without it the model couldn't find the original it was holding a tool to read. `[[slug]]` citations
  not seeded or Read this thread are marked `.ask-unopened`. Reply language is decided in code (`askLang`).
  `callClaudeSub` may only send `tools:'corpus'|'none'`: a helper that doesn't know a value runs its FULL tool set.
- **The gold set** lives OUTSIDE this public repo, in `~/.leandro-os/archivero-gold/` (real ficha names): `node run.js`
  (retrieval, seconds) runs in this repo's local pre-commit hook for any commit touching index.html; `--answers` runs
  research mode on `CLAUDE_MODELS[0]`. A wrong answer in real use becomes a gold item. Model choice matters: list
  questions pass on Opus 5 and fail on Sonnet 5 with the same prompt (22-sep).
- **Teclado.** Three grammars, one law (`k` baja / `j` sube — inverted vs vim on purpose):
  the list (j/k/↵/b), the mesa+sala (their six verdict letters), and **el folio**
  (`folioScroll` + the `view.mode === 'note'` block): j/k/↑↓ step 96px, espacio/AvPág page,
  `g`/`G` ends, `d` documento original, `t` texto completo, `n`/`p` the drawer's neighbours.
  `,` opens settings from anywhere. The step **accumulates on `FOLIO.destino`, never on
  `scrollTop`** — summing on the live position while the eased tween is still travelling
  shortens every repeat and reads as "se traba al bajar rápido".
  `hacerTabulables()` (called once from `renderAll`) stamps `tabindex` on the div-shaped
  clickables inside `#app-root`; an `#app-root` keydown re-emits ↵/espacio as a **click**, so
  keyboard and mouse share one path. Two traps worth keeping: **`el.tabIndex` reads 0 on an
  `<a>` with no href even though it cannot take focus** (guard on the *attribute*, or you skip
  every wikilink), and rows (`data-i`/`data-idx`/`tl-item`) are excluded on purpose — they're a
  selection, not links. The folio's key bar hides under 760px **but not at width 0**: an
  un-laid-out tab reports `innerWidth 0`, which satisfies `max-width:760px`
- Consulta desk (`?` or ✦ preguntar): multi-turn streamed chat over the corpus. Retrieval is
  **budget-driven, never a fixed hit count** — every hit above 15% of the top score goes in
  until `ASK_CHAR_BUDGET` is spent; follow-ups append only fichas the thread hasn't seen.
  `ask.cites` keeps `[n]` numbering stable across the whole conversation.
  **`max_tokens` covers thinking + answer** on opus-5/sonnet-5 (adaptive thinking is ON by
  default) — that's why `ASK_MAX_TOKENS` is 8k, not 1.6k; a `stop_reason: max_tokens` renders
  a "continuar" button instead of a severed sentence. One `cache_control` breakpoint rides the
  newest user block so the next turn re-reads the ficha prefix at ~10% of input price.
  `askThreadBudget()` caps cumulative ficha text and is **derived from the chosen model's
  context window** (`ASK_MODEL_WINDOW`), never a constant — the old flat 520k-char ceiling was
  sized for a 200k window and silently starved every follow-up once opus-5/sonnet-5 went to 1M.
  When the budget can't fit a relevant unseen ficha, the turn appends a visible "hilo lleno"
  line and the sub-header keeps saying so; degradation is never silent.

## Ship rule (SW pinning)
**Every index.html change ships with a `sw.js` CACHE_NAME bump.** The SW is cache-first for
the shell: clients pin whatever index.html their current cache grabbed, and only a changed
sw.js byte-stream triggers a refresh. Jul 10 incident: a commit that skipped the bump left
clients running v1 IDB code against a v2-upgraded database — every cache open threw
VersionError and "nothing persisted". If two sessions ship near-simultaneously, LAST one
must still land on a fresh CACHE_NAME.

## Dev loop
```bash
python3 -m http.server <fresh port>   # SW caches aggressively — bump the port per session
```
Verify round-trip: seed a repo-scoped PAT in Settings → ⟳ → cards appear → open a note →
click a wikilink → reload (corpus must survive from cache). Backport policy: shell plumbing
bugs get fixed in app-shell first, then hand-ported here. **But VERIFY THE SELECTORS EXIST before
porting anything that touches chrome** — the V2 redesign removed the shell's mobile scaffolding
(bottom tabs, side sheet, FAB — see `index.html:1162`) and renamed the rest, so `.topbar`,
`.content` and `.claude-panel` have ZERO matches here; this app uses `#top`, `#work`, `#app`. A
shell block pasted in blind styles nothing while reading as a fix in the diff, and the gate cannot
see it. (Audit 2026-08-17 P1-4/P3-9: the prescribed safe-area port was exactly this no-op.)
