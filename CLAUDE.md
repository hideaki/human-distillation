# Human Distillation

A prototype of a chat for understanding complex ideas with Claude. It looks
like an ordinary chat, and any part of an answer can be asked about on its
own: a sentence, a few highlighted words, a formula, a symbol in a formula, a
box or link of a diagram. The side question opens beside the answer, so the
conversation is a tree and every branch is kept.

The why, the user's design decisions and their preferences are in the
project's memory notes, which load with every session on the author's
machine and are not in the repository. This file is about the code.
`README.md` is the account for a reader who comes to the repository: keep it
in step when a feature is added or the way to publish changes.

## Where things are

    live/                 the app (everything below is about this)
      page.html           the page, in the form Claude publishes (no <html>/<body>)
      styles.css
      llm.js              all that talks to Claude: the instructions, the prompts,
                          the calls, LLM.parse for what comes back, and the
                          inbox (answers sent in from another chat)
      app.js              the rest, in one closure
      dev-runtime.js      a stand-in for Claude, for local work only
      dev.py              the local preview server
      build.py            writes live/dist/human-distillation.html, the one
                          file that is published (git-ignored)
      test/, TESTING.md   the regression tests
    README.md, LICENSE    for readers of the repository (MIT)
    docs/                 the README's screenshots, from the local preview in
                          its light colours, 1360x900 at twice the density.
                          Two show the worked example; `sent-answer.png` is
                          `/?send=sample`, taken with headless Chrome. Retake
                          them when the page's look changes. Also `demo.gif` and `demo.mp4`,
                          recorded on the live artifact with Claude's own
                          answers: frames from the Chrome extension's
                          recorder, cut with ffmpeg (Claude's bar cropped,
                          the other conversations covered, captions added,
                          each scene opened with a pause). The last two
                          scenes are a later take in a smaller window, and
                          a little larger. The README's caption keeps to
                          one line and leaves these details to this file.
                          Also `duplicate-sign-in.png`,
                          `duplicate-menu.png` and
                          `duplicate-confirm.png`, for the README's steps to
                          a copy of one's own: the shared copy in a
                          browser, in Claude's light colours, cut from the
                          author's screenshots of 11 December 2026 (each
                          760 wide, from a 2000-wide shot: the top right
                          corner, the top left with the "⋯" menu open, and
                          the dialog in the middle) with numbered rings
                          drawn by ImageMagick. Retake them when Claude's
                          way to duplicate changes.
                          Also `design-questions.md`: why the questions
                          feature has its shape (see the working rules).
    index.html, app.js, content.js, styles.css (in the root)
                          the first mock, with canned content. Superseded; leave it.

## Run, test, publish

- Preview: `python3 live/dev.py`, or the `live` configuration in
  `.claude/launch.json`. Port 4174. `/` is the page with the stand-in, `/built`
  the built file, `/test` the flow tests.
- The stand-in answers with placeholder text. Words in a question steer it:
  `#math`, `#abbr`, `#slow`, `#long`, `#error`, `#refuse`, `#deny`, "notion" and `#web`
  (with `#parts` or `#skim` for a long page, read whole or only its start).
  A question asked with "Read the other threads" is answered with a line
  that says how many threads and turns the stand-in was shown; words in
  those threads do not steer it.
  `?missing=web` or `?missing=notion` in the page's address plays a viewer
  who has not added that connector. `?visitor&missing=sample` plays a
  visitor to someone else's copy who cannot ask (the shared copy), and
  `?missing=sample` alone the owner of a copy published without `sample`.
  For the inbox: `?send=questions` has a
  sample answer arrive that asks the reader four questions, the last with
  no quote and worded with its options (in a question's
  thread, "What would you pick?" or `#offer` makes the stand-in propose an
  answer, and `#offer:1,3` in any thread proposes for questions 1 and 3),
  `?send=sample` has a
  sample answer arrive, `claude.deliver({...})` in the console sends any
  other, `?missing=db` is a copy published without the store, and `?visitor`
  a viewer who is not the owner.
- Tests: `npm test` runs the parsing tests, the Notion tests, the web tests,
  the inbox tests, the sheet tests, the threads tests and the static check.
  The flow
  tests run in the Browser pane at `/test`. `live/TESTING.md` explains all
  three, including the grid (every per-thread action in every kind of thread).
- Publish: the app lives as two Claude artifacts in the author's Claude
  account: one for experiments, and a copy for sharing, which is the one the
  README's "Try it now" line points to. Be sure which is meant before
  publishing. Their links are in the memory note about the artifact, and the
  experimental one's is kept out of this file, which is public. Order:
  `npm test`, then
  `python3 live/build.py`, then the flow tests on `/test?page=built`, then
  publish `live/dist/human-distillation.html` to that URL. From a new
  conversation, read the artifact first and pass the URL, or a second artifact
  is created. Leave `capabilities` out so the stored ones are kept (`sample`,
  and `mcp` for Notion's `notion-search` and `notion-fetch` and for Parallel
  Search's `web_search` and `web_fetch`). To add a connector, state the whole
  set: a stated set replaces the stored one. The inbox needs `db` with the
  rule `{path: "inbox", read: "owner", write: "owner"}`, as the README's
  publish step gives it. An artifact published before the inbox has no `db`
  stored, so its first publish with the inbox states the whole set. Never
  declare `db` without that rule: the default lets everyone the page is
  shared with read what was sent to it.
- Nothing is published without a full pass of the tests.

## How the app talks to Claude

The published page runs inside Claude and uses the runtime Claude gives it:
`claude.use("sample")` asks Claude on the viewer's own account, and
`claude.use("mcp")` calls the viewer's Notion connector. That is how the app
uses the user's existing connections with no sign-in of its own.

- Claude keeps nothing between calls. Every question is sent with the turns
  on the path that leads to it, and with the instructions in `rules()` as the
  first turn (there is no system prompt).
- The instructions state today's date from the viewer's clock (`dateWords`).
  Without it Claude takes the year its knowledge ends for the present.
- An answer is prose, then optionally one fenced `graph` block, then a line
  `@@@` followed by `term: <term> = <definition>` and `next: <question>` lines.
  Formulas are LaTeX: `$...$` in a sentence, `$$...$$` on a line of its own.
- The definition of an abbreviation opens with what its letters stand for,
  and so does an answer to a question about one. Only `rules()` makes this
  so: the page neither checks it nor has a field for it, and an abbreviation
  is listed as a term on the same grounds as any other.
- The model is chosen by tier (Fast, Balanced, Deep), not by name.
- A question asked with a button is worded by the page in English and
  reaches Claude as the person's turn. Each ends with `WORDED`, which says
  the app wrote it and asks for the language of the answer it is about, and
  `rules()` explains the mark. Without it a Japanese thread is often
  answered in English. A typed question is not marked. Add `WORDED` to any
  new prompt the page words.
- Claude reads Notion through two functions the page lends it for one
  question, `notion_search` and `notion_fetch`. The page makes the connector
  call itself and hands the result back, and what it hands back may be 32 KB
  at most. So a longer page goes in numbered parts (`partsOf`): the first
  result says how many there are and what each holds, and Claude asks for the
  others with `part`. One answer reads 180 KB of pages at most, less in a long
  thread. Every result opens with the page's title and URL, and `rules()` asks
  for a link to the page at the end of each paragraph that draws on it. The answer keeps which parts were read (`parts`, `of` on the
  source).
- Claude does not remember what it read. Each later question is told every
  page the answers above it read and how much of each (`refs`, `howMuch`;
  it would otherwise take a cut repeat for a cut reading), with their text as
  far as 60 KB
  per answer goes, shared between that answer's pages (`settle`): short pages
  whole, long ones cut. When the thread is too long to send, the oldest
  answers' pages are cut down to their names. A question asked by pointing or
  with one click gets the Notion functions only if it was typed or its thread
  has read a page already (`notionFor`), so that it can read again.
- The web works the same way, through the viewer's Parallel Search connector
  (`WEB` in `llm.js`): `web_search` and `web_fetch` are lent for a question
  when "Search the web" is ticked. A web page is read in parts and carried on
  like a Notion page (its source has `from: 'web'`; a Notion source has no
  `from`). A search hands Claude excerpts; later questions get only what it
  found, by title and address (`found`, `searched`).
- `web_fetch` reads only an address that the person, a search result or a
  page already read has named (`mayRead`). An address Claude put together
  could carry what it read in the person's Notion out to another site. Keep
  this check when changing the tools.
- The inbox: `claude.use("db")` is a store Claude keeps for the artifact,
  which a Claude session of the owner can write to from outside (the
  `ArtifactData` tool here, the same from an ordinary chat). A chat's Claude
  writes one document to the collection `inbox`; the comment at the top of
  `page.html` is its instructions, found when it reads the artifact.
  `LLM.inbox` listens, `LLM.fromInbox` turns a document into turns, and
  `takeDocs` in `app.js` makes the conversation. Its turns have `given: true`
  and were never asked of Claude here; the first one's `prompt` ends with a
  note that says so and asks for the `@@@` section from then on, since the
  sent answers have none. A summary of the earlier chat (`context`) also
  travels in that first `prompt`, and nowhere else: `LLM.summaryIn` reads it
  back, and the main pane shows it folded above the first turn
  (`summaryBox`). `store.taken` keeps a document from being opened
  twice in one browser. The document stays in the store until its
  conversation is deleted.
- The sheet: a sent document may list the questions its answer asks the
  reader (`questions`: `quote` and `question`). The note in `page.html` asks
  for one entry per decision, never one for a batch, and for the options and
  the recommendation the asker gave in `question`, which may be 1,500
  characters (`ASKED` in `llm.js`). One the answer only points to comes
  with no `quote`. Claude here gets each question whole; a row of the strip
  shows two lines of it and "Copy reply" its first 200 characters
  (`RECALLED`). They become `state.sheet`,
  one per conversation: `{ rev, checked, copied, node, asks }`. `findQuote`
  places each quote in the drawn text, by its letters and digits where the
  markup differs. Only the reader's actions write to the sheet (`settle`).
  The three helps (`LLM.HELPS`) and "Check them together" (`LLM.CHECK`) are
  worded by the page and end with `WORDED`. The menu of a question
  (`openAskPop`) offers one of them, "Help me answer", and a box for the
  reader's own question (`LLM.askedPrompt`, not marked); the other two are
  chips in the question's thread. A question that has a thread gets no new
  one from its menu, only "Open the thread", as a passage with a thread
  opens it. The first turn of a question's thread keeps the question in
  `lead`, and `buildText` draws it as the first block of that reply
  (`.lead`), before Claude has written anything, so its words are pointed
  at like any other text. It counts in the reply's offsets, also in the
  write-up, but is not in `raw` and is not sent as part of the reply. A
  passage inside it has `lead: true` on its anchor, and its prompt says
  "the question you asked me" where another says "your answer"
  (`pointedIn` in `llm.js`). A thread made before this has no `lead`. Every question of the
  conversation is sent with `LLM.sheetNote`, added to the turn being asked
  in `turnsFor` and never kept in a turn's `prompt`, so a thread always goes
  by the answers as they stand. In every thread of such a conversation
  `rules()` allows proposals, for any of the questions: `answer 3:` and
  `why 3:` under the `@@@`, with the number the question has in the note.
  `LLM.parse` reads them as `offers` (`n`, `text`, `why`) only below the
  separator, since "Answer: 42" may end any answer. One with no number
  (`n` 0) is for the question its thread is about (`askOf`: the question's
  own thread, or a passage thread inside it), and is dropped elsewhere.
  `offerBox` names the question and shows the answer it would replace.
  Claude here did not ask the questions: the "why" prompt tells it to say
  when it infers. "Copy reply" is `LLM.replyText`, with no call. The design
  and what was decided against (marking assumptions, reasons from the
  sender, marks on answers that have gone stale, "Answer this" by hand) are
  in `docs/design-questions.md`.
- Only the artifact's owner can use the inbox: the rule says so, and the
  store refuses a write from an outside visitor whatever the rule. So it
  works on a person's own copy and never on a copy they were given a link
  to. `rt.inbox` is false for a viewer who is not the owner (`isOwner()`
  needs no declared capability). A duplicate of the shared copy is its
  maker's own copy and has the inbox: the shared copy declares `db` with
  the rule since 11 December 2026, and a duplicate made after that took an
  answer sent from a chat (seen by the author; whether the duplicate also
  carries the owner-only rule was not read back).
- A visitor to someone else's copy may get no `sample`: seen on the shared
  copy in a browser, signed out and signed in, and in the Claude desktop
  app, where Send stayed grey until the visitor duplicated the artifact
  (Share, then Duplicate; since December 2026 the README's steps go by the
  "⋯" menu beside the title instead, and whether Share still offers
  Duplicate was not checked). The page treats it like any view without
  Claude (`rt.state` is `'none'`, `offline()` in `app.js`), except in what
  it advises.
- That advice is worded in one place, `LLM.howTo`, for the bar under the
  header, the toasts, the tooltips of a question's menu and the
  `no_runtime` error. Outside Claude (no `window.claude`): open the page
  inside Claude. Inside Claude (`rt.inside`) with no `sample`: make a copy,
  with Share, then Duplicate. The bar also says to sign in. The owner of
  such a copy (`rt.owner`, from `isOwner()`) is not told to duplicate, since
  a copy of their own copy would be no better: they are told to publish it
  again with `sample`. Where `isOwner()` cannot be asked, the viewer is
  taken for a visitor here, and for the owner by the inbox. When Claude's
  Share menu changes, `howTo` is what to change, with the README's steps and
  its two screenshots.
- The other threads: a question is sent with its own path and nothing
  else, unless "Read the other threads" is ticked under the message box.
  Then the turn has `wide`, and `runNode` hands `LLM.ask` the rest of the
  conversation as it stands (`threadsFor` in `app.js`: every finished turn
  not on the path, grouped into threads by `homeOf`, each with the title
  the map gives it). `LLM.treeNote` words it as a note, added to the turn
  being asked before the sheet's note (`fitted`) and never kept in a turn's
  `prompt`. It never reaches across conversations. Pages those turns read
  go by title, address and how much was read, without their text; an
  address in the note counts as named for `mayRead`, as one in the answers
  above does. The note has what the path leaves of the prompt, 100 KB at
  most and 30 KB at least (`TREE`, `TREE_LEAST`); too long, its oldest
  answers are cut to their start and then left out, questions kept. The
  answered turn keeps `read`: `{ at, turns, cut }`, the turns it was shown
  and those not shown whole, and nothing of their text. A later question in
  the thread gets the threads afresh, with what its last reading did not
  have marked "(new)" (a turn not in `read.turns`, or `redone` since: "Try
  again" stamps that). A turn above whose answer read the threads says so
  in one line (`readThen`). `rules()` gets a line for it, and asks Claude
  to name the thread a point comes from by its title.
- The box belongs to the thread, not to `prefs`: it starts as the turn
  above was asked (`wideNext`; an explanation in between does not count),
  `ui.wide` holds what the reader set for the next question, and moving
  the end of the thread drops that (`setLeaf`). It is offered only where
  there is a turn off the path (`hasOthers`). A thread opened by pointing
  at an answer that read the threads is asked with them too; any other
  starts without. "Explain it back", the sheet's helps when they open a
  thread, and "Check them together" are never asked with them. Under the
  answer, `threadsRow` names the threads read, each a button that opens
  its thread.
- A connector the viewer has not added: `connectors()` asks the runtime for
  the list at load (listing never prompts) and `rt.missing` records what is
  absent. That lookup is then not lent to Claude, and the message box shows
  it as "not connected" in place of its tick box. A call refused as
  `server_not_connected` does the same from then on (`lacks`).

## How the page is put together

- Data: `store` holds every conversation in `localStorage` under
  `human-distillation-live-v1`. A conversation is a tree of `nodes` (one per
  question and its answer), plus `cols`, the threads on screen left to right.
- A side thread is a node with an `anchor`. Six shapes, the last two only
  in a conversation that was sent with questions (see "the sheet" above):
  `{..., ask}` the thread of a question, whose `text` is the question, and
  `{..., check: true}` the check of the answers. Neither draws a mark in the
  text, and one with no passage has `start` past the end of the answer
  (`FAR`). The other four:
  `{start, end, text}` a passage; `{..., math: true}` a formula;
  `{..., math: true, sym}` a symbol in a formula; `{..., fig, part}` a part of
  a diagram. `start` and `end` are character offsets into the answer's
  rendered `textContent`.
- "Explain it back" is a turn like any other, with `back: true`. Its `q` is
  the reader's explanation and its `prompt` wraps that in the request to check
  it (`LLM.backPrompt`). The message box itself changes over to take it
  (`ui.back`, per thread); there is no second box.
- The threads on screen share the width of the window. A line of text stops
  at `--measure` (800px); the rest is margin (`--gut`, from the pane's width
  as a container), which diagrams and display formulas may use. A pane that
  changes width wraps its text again, so `renderPanes` puts a place in the
  text back where it was (see "keeping the place" in `app.js`).
- "Copy" under an answer (`copyAnswer`) puts that answer on the clipboard
  as Markdown (`markdownOf`): Claude's text without the `@@@` section, a
  diagram as Mermaid, as in the write-up. The question a question's thread
  opens with is not part of it. It stands at the right end of the row
  under the answer (`.tools`), which every answer with text now has. Where
  the clipboard is refused the text is shown under the answer, selected,
  until the thread is next drawn. Selecting words of an answer does not
  copy them: a selection is read as pointing, and the page drops it.
- Diagrams and formulas are drawn inside shadow roots, so their drawn text
  stays out of those offsets. A formula's element also holds its LaTeX source
  as hidden text, so a formula does count in the offsets and travels with a
  quoted sentence. A diagram does not.
- Diagrams: Claude writes relations (`A -> B : label`), `parseGraph` reads
  them, dagre lays them out, the page draws the SVG.
- Formulas: MathJax 3.2.2 (`tex-svg`, from cdnjs, the last script in
  `page.html`, configured in `app.js`) draws each as SVG. Results are cached
  and cloned. Symbols are found by walking MathJax's drawing and its MathML
  side by side (`markSyms`), and their LaTeX is rebuilt from the MathML
  (`mmlTex`).
- Definitions: an answer shows its own terms and those defined by other
  answers of the same conversation (`termsFor`).
- Text: `blocks` reads paragraphs, lists, code, formulas, diagrams, and also
  tables and rules. Claude is told to write no headings and no tables here;
  those two exist for answers that were sent in. A heading becomes a bold
  paragraph.

## Things that have bitten

- MathJax arrives after the first render. Until then, and for LaTeX it cannot
  read, a formula shows its source and has the class `raw`.
- MathJax fetches some packages on demand (`\boldsymbol`, `\cancel`). Nothing
  else may be typeset while one loads, or MathJax loses track of it; `math.wait`
  enforces this. Do not call `MathJax.tex2svg` around it.
- The published page may load scripts only from a few CDNs (cdnjs, jsdelivr,
  unpkg) and stylesheets only from Google Fonts. Everything else must be
  inline. This is why formulas are SVG: no font files and no stylesheet.
- No `alert`, `confirm` or `prompt` in the published page.
- The ask menu opens on `mouseup` and closes on `mousedown` outside it or on
  any scroll.
- A local with the name of an outer helper once broke "Check" in every side
  thread. The static check reports this kind; run it.
- This machine's shell is bash 3.2. A heredoc that contains backticks or `$(`
  is refused: put longer scripts in a file.
- In the Browser pane, screenshots can lag and the viewport size resets
  between turns. Read the DOM in preference to a screenshot.
- A page that is not on screen (the Browser pane hidden) gets no `resize`
  event and hears of its scrolls late. The page notes where each thread is on
  `scroll`, so a flow test that scrolls and then needs that note sends the
  event itself.

## Working rules here

- Git: commit finished, checked work. A feature goes on its own branch and
  is merged into `main` when the user says so. The repository is public on
  GitHub (`origin`, github.com/hideaki/human-distillation): push only when
  the user asks, each time, and only `main`.
- `docs/design-questions.md` says why the questions feature has its shape,
  and this file says how the code does it. Neither repeats the other. The
  doc's text down to "Open questions" is the design of 25 November 2026 and
  is not edited. A change that adds or reverses a decision about the
  feature gets a dated entry under "Decisions since", in the same commit:
  what was decided and what prompted it, with no function or field names,
  which belong here.
- Nothing private goes into a tracked file or a commit message: no key, no
  address of the user's, nothing read in their Notion. Fixtures and the
  stand-in use made-up pages.
- The live page acts on the user's Claude account. Pressing its permission
  prompts, or running a real question on it, needs the user's go-ahead each
  time. What is seen of the user's Notion there is private.
- What has and has not been seen working on the live page is tracked in the
  memory note about the artifact. Keep it current after each publish.
