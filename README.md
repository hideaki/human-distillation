# Human Distillation

A prototype of an AI chat optimized for understanding hard ideas, in which any
part of an AI's answer can be asked about on its own: a sentence, a formula, one
symbol in it, a box of a diagram.

## The problem to solve

Learning and understanding things through conversation with an AI is
becoming the main way for a person to learn something new, and the most
efficient one.

That same step is also becoming the bottleneck of human-AI collaboration:
the two get only as far as the person can follow what the AI tells them.

This project is my pursuit of the ideal interface for a person to learn from
AI.

## Demo

![A 72-second demo: a question, a side thread opened on a sentence, "Got it" leaving a takeaway, a question about one symbol of a formula, a question about a box of a diagram, and the map](docs/demo.gif)

**[Try it now →](#try-it-now)** Five clicks, with your own Claude account.

## What it is

A prototype of an AI chat for understanding complex ideas, implemented as a Claude Artifact.

It looks like an ordinary chat, except that any part of an AI answer can be asked about
on its own: a sentence, a few highlighted words, a formula, one symbol in a
formula, a box or a link of a diagram, **recursively**. The side question opens beside the
answer it is about. So the conversation is a tree, and every branch is kept.

![An answer about knowledge distillation, with a side thread open beside the sentence it asks about](docs/side-thread.png)

## The idea

An answer to a hard question usually raises several new ones. In a linear
chat you follow one of them and the answer you were reading scrolls away, or
you ask them all at once and the thread loses its line. Three ideas, added on
top of a chat that otherwise behaves as usual:

1. **A tree, not a chain.** A side question does not push the conversation
   on. It opens beside the passage it is about, and when it is settled you
   are back where you left off. No branch is the "main" one; all are kept.
2. **Point, don't type.** Click a sentence or highlight some words, then
   press "Explain further". Typing a question of your own is possible and
   never required.
3. **Terms explained in place.** Words the reader may not know get a dotted
   underline and a one-line definition on hover.

None of this costs anything when it is not used. It is there for the moment
an answer loses you, which happens a lot with hard material.

## What it does

- **Ask about a part.** A click on a sentence, or a selection of any words,
  opens a small menu: "Explain further", a box for your own question, and
  "Later", which asks in the background while you keep reading.
- **Side threads.** The answer opens in a thread beside the original, with
  the passage highlighted. A side thread can have side threads of its own.
  "Got it" closes one and leaves a one-line takeaway on the passage.
- **Branch anywhere.** "Continue from here" under an earlier answer starts a
  new branch there and folds what came after.
- **Read the other threads.** A thread knows only the turns that lead to
  it. With "Read the other threads" ticked under its message box, a question
  is sent with the rest of the conversation too, as it stands at that
  moment: for a question about the whole, or to carry an idea from one
  thread into another. The answer names the threads it read.
- **Diagrams.** Claude includes a diagram of relations when it judges one
  helpful, or when asked ("Show this as a diagram"). Every box and link can
  be clicked and asked about.
- **Formulas.** Typeset with MathJax. A click on a formula asks about the
  formula, and a click on one symbol in it asks about that symbol.
- **Definitions.** Each answer lists the terms it introduces. They carry over
  to later answers, and a term marked as known is not defined again.
- **Explain it back.** The message box changes over to take your own
  explanation, and Claude checks it: what is right, what is off or missing,
  and one question on the weakest point.
- **Your Notion.** With "Look in my Notion" ticked, Claude searches and reads
  your pages through the Notion connection you already have in Claude, and
  names the page each point comes from. Long pages are read in parts.
- **The web.** With "Search the web" ticked, Claude searches the web and
  reads web pages through the Parallel Search connector, for what is recent
  or what it is not sure of, and links the page each point comes from. Every
  question also tells Claude today's date, so that "the latest" means now.
- **Answers from another chat.** An answer you got in any Claude chat can be
  studied here. Ask Claude there to send it to your copy of the page, alone
  or with a summary of the chat so far. It opens as a new conversation, and
  every part of it can be asked about. See
  [Send an answer from another chat](#send-an-answer-from-another-chat).
- **Questions another chat asked you.** When that answer asks you several
  things at once, the page marks each question where it stands. You answer
  them one at a time, with Claude's help where you want it, and copy one
  reply back. See
  [Answer what another chat asked you](#answer-what-another-chat-asked-you).
- **A map.** The sidebar shows the tree, with what is open, queued and
  resolved, and a button to the next open question.
- **Write it up.** Turns the whole tree into one document.
- **Copy an answer.** "Copy" under any answer puts that answer on the
  clipboard as Markdown, to paste into another chat or a document.
- **Reader and model.** "New to this" or "Knows the basics" sets how much is
  assumed. "Fast", "Balanced" or "Deep" picks the model tier.

![The ask menu on a single symbol of a formula, above a diagram whose boxes can be clicked](docs/formula-symbol.png)

## Try it

The app runs as a Claude artifact, and that is the one way to use it for
real: the answers come from Claude, on your own account.
[The shared copy](https://claude.ai/artifact/DT4Eotmtno3AZhJtxc7fA5) is open
to anyone. A visitor can read it, but cannot ask on
it: the message box stays grey, signed in or not (seen in a browser and in
the Claude desktop app). There are two ways to a copy of your own:

- **Duplicate the shared copy**, in the five clicks of
  [Try it now](#try-it-now). The copy does
  everything: you can ask on it, and a Claude chat of yours can
  [send it an answer](#send-an-answer-from-another-chat) to study. It stays
  as it was when you duplicated it, so it does not get later versions of the
  app.
- **Publish it yourself**, as described below, for a copy you can change and
  bring up to date.

It has no server and no API key. It is one HTML file that Claude hosts
as an artifact, a page on claude.ai that is private until you share it. The
page uses the runtime Claude gives a page it hosts:

- `claude.use("sample")` asks Claude on the viewer's own account.
- `claude.use("mcp")` calls two of the viewer's connectors: Notion
  (`notion-search` and `notion-fetch`, both read-only) and, for the web,
  Parallel Search (`web_search` and `web_fetch`).
- `claude.use("db")` is a small store that Claude keeps for the artifact. The
  page uses one collection of it, `inbox`, where a Claude chat of the
  artifact's owner can leave an answer for the page to open.

So the page runs on the Claude, the Notion and the web search of the person
using it, and the app has no sign-in of its own.

### Try it now

1. Open [the shared copy](https://claude.ai/artifact/DT4Eotmtno3AZhJtxc7fA5).
   It shows a worked example.
2. Click **Sign in**, at the top right.

   ![The top right corner of the shared copy, with "Sign in" marked 2](docs/duplicate-sign-in.png)

3. Click **⋯**, beside the title.
4. Click **Duplicate**.

   ![The menu beside the title open, with "⋯" marked 3 and "Duplicate" marked 4](docs/duplicate-menu.png)

5. Click **Duplicate** again.

   ![The dialog "Duplicate Human Distillation?", with its "Duplicate" button marked 5](docs/duplicate-confirm.png)

The copy is yours. Type a question and press Send.

### Publish your own copy

You need Claude Code, signed in to your Claude account. To read Notion or
search the web you also need that connector, Notion or Parallel Search, added
in Claude's settings under Connectors. Each is optional.

1. Get the code and build the file that is published:

   ```bash
   git clone https://github.com/hideaki/human-distillation.git
   cd human-distillation
   python3 live/build.py
   ```

   This writes `live/dist/human-distillation.html`, with the styles and
   scripts inside it.

2. In Claude Code, opened in this folder, ask for it to be published:

   > Publish `live/dist/human-distillation.html` as an artifact, with the
   > capabilities `sample`, `mcp` for the Notion connector's
   > `notion-search` and `notion-fetch` and the Parallel Search connector's
   > `web_search` and `web_fetch`, and `db` with a rule that only the owner
   > may read or write `inbox`.

   Those capabilities, as Claude declares them:

   ```json
   {
     "sample": {},
     "mcp": {
       "servers": [
         { "server": "Notion", "tools": ["notion-search", "notion-fetch"] },
         { "server": "Parallel Search", "tools": ["web_search", "web_fetch"] }
       ]
     },
     "db": {
       "rules": [{ "path": "inbox", "read": "owner", "write": "owner" }]
     }
   }
   ```

   Leave a connector out to publish without it, or leave `mcp` out to publish
   with neither. The page then does not offer that box under the message box,
   and everything else works. Leave `db` out and the page cannot be sent an
   answer from another chat; everything else works. Keep the rule if you
   keep `db`: without it, anyone you share the page with could read what was
   sent to it.

3. Claude answers with a link of the form `https://claude.ai/artifact/…`.
   Open it in Claude.

Which capabilities are on offer depends on the Claude account.

### The first questions

- **The first question.** Claude asks whether this page may use Claude on
  your account. Allow it. Answers count against your own usage.
- **The first question with "Look in my Notion" or "Search the web"
  ticked.** Claude asks again: for access to that connector, and for
  permission to run its two tools.

After that the page is not asked again. A page that was refused says so in a
bar under its header, and a reload asks once more.

A connector you have not added to Claude shows under the message box as "not
connected" in place of its tick box. A click on it says how to add it.

### Send an answer from another chat

A hard answer often turns up in an ordinary Claude chat, in the middle of
other work. It can be moved here to be studied, without asking the question
again.

This needs a copy of your own: a
[duplicate of the shared copy](#try-it-now), or one you
published with `db` as above. In any Claude chat, after the answer you want
to study, say for example:

> Send that answer, with its question, to this artifact:
> `https://claude.ai/artifact/…` (the link of your copy)

Claude reads the page, finds the note at its top that says what to write,
and writes one document to the page's inbox. The page opens it as a new
conversation: at once if the page is open, and otherwise the next time it
is. Its row in the list of conversations is marked "Sent". From there it is
an ordinary conversation of the page. Any sentence, formula or table cell of
the sent answer can be asked about, and the thread can be carried on by
typing.

![An answer sent from a chat, open in the page: its question, a formula and a table, with the summary of the earlier chat folded in one line above it](docs/sent-answer.png)

What can be sent, and how to ask for it:

| You ask for | What arrives |
| --- | --- |
| The answer | The answer, word for word, and the question it replied to |
| "…with a summary of our conversation so far" | The same, and a summary. It sits folded in one line above the conversation, "Summary of the earlier chat", and Claude is given it with every question asked there |
| "…with the turns before it" | The earlier questions and answers as turns of the conversation, each of which can be asked about. For a short chat |

A few things about it:

- **Formulas.** The note asks Claude to write formulas in LaTeX, since only
  those can be clicked. A chat sometimes writes a symbol in a sentence as a
  plain character all the same.
- **Tables and headings.** An answer from a chat often has them. The page
  draws a table as a table and a heading as a bold line. Its own answers
  have neither.
- **Not on the shared copy itself.** Only the owner of an artifact can write
  to its store, so nobody can send an answer to a copy they were only given
  a link to. A duplicate is your own, so it works there (seen on a duplicate
  made on 11 December 2026). A duplicate made before that day has no store,
  because the shared copy had none until then: duplicate it again.
- **Where the document stays.** In the artifact's store on Claude's side,
  readable by you alone, until you delete the conversation in the page. Your
  other browsers and devices open it from there too. What you ask after that
  stays in the one browser, like any conversation of the page.
- **Without a browser.** The page does not have to be open when the answer
  is sent.

### Answer what another chat asked you

A chat often ends an answer with several questions at once: decisions it
needs from you before it goes on. Sent to the page, such an answer arrives
with its questions marked, and you can settle them one at a time.

- **The marks.** Each question is highlighted where it stands in the text.
  One that the answer only points to, such as a choice it left open in an
  earlier turn or in a file, has no mark and is in the sheet below.
  A click opens its menu, which has two parts. "Your answer" has a box for
  the answer and one for your reason, and "Leave it to the asker", which
  hands the decision back to the chat that asked. "Get help" has one
  button, "Help me answer", and a box for a question of your own.
- **The help.** Either one opens a side thread on that one question.
  "Help me answer" says what depends on your answer and what the choices
  are, then asks you one easy question at a time. In the thread, "Why do
  you ask?" and "What would you pick?" are one click each. Once a question
  has a thread, its menu leads to the thread instead. The thread opens
  with the question itself, whole and word for word, above the first
  reply. So its words can be asked about like any other text: click a
  sentence of it or highlight a few words. Claude in the page
  did not ask the question. What it says about it is inferred from what
  was sent, and it is asked to say so.
- **A proposed answer.** When a reply arrives at an answer, it ends with
  the answer, a short reason and "Use as my answer". Any thread of the
  conversation may propose for any of the questions, since each knows them
  all: a side point of one question often settles another, or changes an
  answer you gave. The box says which question it is for, and for one you
  have answered it shows your answer and offers "Replace my answer".
  Nothing joins your answers until you press the button or type your own.
- **The sheet.** Your answers are kept together in a strip above the
  message box: "3 questions for you, 1 settled". Every question you ask
  Claude in that conversation is sent with the answers as they stand, so
  each thread knows what the others settled.
- **Check them together.** Opens one more thread, in which Claude reads all
  your answers with their reasons and names any that conflict. Checking
  again after a change continues that thread.
- **Copy reply.** Puts the questions with your answers and reasons on the
  clipboard, for pasting into the chat that asked. Questions still open are
  listed as not answered yet. A long question is given by its start, since
  the chat that asked wrote it.

For this the sending chat lists what its answer leaves for you to decide,
which the note at the top of the page tells it to do: one entry for each
decision, never one for a whole batch of them, each worded with the options
and the recommendation it had given. An answer sent without that list is an
ordinary sent answer. Your answers stay in the one browser, like any
conversation of the page.

Why it has this shape, what was decided against, and what each real try
changed is in [docs/design-questions.md](docs/design-questions.md).

### Good to know

- **A copy of your own.** A duplicate of the shared copy, like a copy you
  published, is private until you share it. Its questions are answered by
  Claude on your own account, so they count against your usage, and the
  first one asks you to allow that. A Claude chat of yours can also
  [send it an answer](#send-an-answer-from-another-chat) to study. In the
  Claude desktop app you are already signed in, so [Try it now](#try-it-now)
  starts at step 3.
- **Where conversations live.** In the browser's `localStorage`, for that
  artifact, and nowhere else. They survive an update of the artifact. They do
  not follow you to another browser or device. "Write it up", then "Copy as
  Markdown", takes a conversation out. The one exception is the start of a
  conversation that was sent from another chat, which stays in the
  artifact's store as described above.
- **What Claude sees.** Each question is sent with the turns on the path that
  leads to it, and with nothing from other branches or other conversations.
- **Sharing.** Someone you share the artifact with sees none of your
  conversations, which are in your browser. They can read the worked
  example, but cannot ask there (seen in a browser and in the Claude desktop
  app). The bar under the header tells them to make a copy of their own
  ([the clicks](#try-it-now)). A duplicate is their own copy:
  its questions run on
  their Claude account and their connectors, and its conversations stay in
  their browser.
- **What a search sends out.** With "Search the web" ticked, the queries
  Claude writes go to Parallel Search, and a page is fetched through it.
  Claude may read only an address that you, a search result or a page it
  already read has named, so that it cannot make up an address that carries
  what it read in your Notion to another site.
- **Model.** "Fast", "Balanced" and "Deep" are tiers, not model names. A tier
  the account does not have is not shown.

### Update it

Build again and ask Claude Code to publish the file to the same link. When
the capabilities are not mentioned, the ones already declared are kept. To
add a connector later, state the whole set again: a stated set replaces the
one that was there. The same goes for a copy that was published before the
inbox existed: to give it one, state the whole set once, with `db` and its
rule. In a
new Claude Code conversation, give it the link, or it makes a second
artifact.

### Outside Claude

Opened as a plain file, or served from anywhere else, the page finds no
runtime. It says so in the bar under its header, and what is already stored
can be read but nothing new can be asked.

The repository also has
[a local preview](#the-local-preview-for-work-on-the-interface). It answers
with placeholder text and is for work on the interface, not for use.

To put another model behind the page, replace the runtime:
`live/dev-runtime.js` implements the same calls with placeholders, and
is the place to start.

## Architecture

The page is the same wherever it runs. What differs is what stands behind
`window.claude`: Claude's runtime when the page is an artifact, and a
stand-in in the local preview, which exists to build and test the interface.

### As an artifact

```mermaid
flowchart LR
  subgraph tab["The viewer's browser, in claude.ai"]
    direction TB
    subgraph page["The page: one HTML file"]
      direction TB
      app["app.js<br/>the tree of turns, the threads on screen,<br/>the ask menu, diagrams, formulas"]
      llm["llm.js<br/>instructions and prompts, the calls,<br/>the Notion and web functions, parsing"]
      store[("localStorage<br/>every conversation")]
      app <--> llm
      app <--> store
    end
    rt["Claude's page runtime<br/>window.claude"]
    llm -- "use('sample')" --> rt
    llm -- "use('mcp')" --> rt
    llm -- "use('db')" --> rt
  end
  claude["Claude<br/>on the viewer's account"]
  notion["Notion<br/>through the viewer's connector"]
  web["The web<br/>through the viewer's<br/>Parallel Search connector"]
  inbox[("The artifact's store<br/>the collection inbox")]
  chat["A Claude chat<br/>of the artifact's owner"]
  cdn["CDNs<br/>MathJax, dagre, fonts"]
  rt <--> claude
  rt <--> notion
  rt <--> web
  rt <--> inbox
  chat -- "writes an answer" --> inbox
  cdn -.-> app
```

**One file and no server.** Everything the app is runs in the page.
`build.py` puts `styles.css`, `llm.js` and `app.js` inside `page.html`, and
that one file is what Claude hosts. The only things fetched from elsewhere
are MathJax, the layout library dagre and the fonts, from public CDNs.

**Two halves.** `app.js` is the interface: it holds the conversations, draws
the threads, finds what a click points at, lays out diagrams and typesets
formulas. `llm.js` is everything that talks to Claude: the instructions, the
prompt for each kind of question, the calls, the functions that read Notion
and the web, and the reading of what comes back. `app.js` never calls the runtime itself.

**One way out.** The page reaches the outside only through `window.claude`.
`use("sample")` gives a function that sends turns to Claude and streams the
answer back. `use("mcp")` gives a function that calls a tool of one of the
viewer's connectors. Both act as the viewer, and Claude asks the viewer
before the first call of each. `use("db")` gives the artifact's store, which
is the one way in: an answer sent from another chat arrives there.

### `window.claude` and `use("sample")`

`window.claude` is an object that Claude's viewer puts on a page it hosts,
before any of the page's own script runs. A copy of the page opened outside
Claude does not have it. It has one member, `use`:

```js
const sample = await window.claude.use("sample");
```

`use(name)` asks for one capability by name and gives a promise. The promise
resolves to the capability, or to `null` when this view cannot offer it: the
artifact did not declare it when it was published, or the viewer's account
or app does not have it. A visitor to someone else's copy has been seen to
get `null` for `sample`. Asking costs nothing and shows the viewer nothing.
`llm.js` asks for `sample` and `mcp` once, when the page loads, and the page
shows a bar under its header if Claude is not there.

`sample` is a single function that asks Claude and gives a promise of the
answer. This is the call the app makes for a question about a sentence,
simplified:

```js
const { text, truncated } = await sample(
  [
    { role: "user", content: rules },   // the instructions, as the first turn
    { role: "user", content: "How does knowledge distillation work?" },
    { role: "assistant", content: "Knowledge distillation trains a small model…" },
    { role: "user", content: 'About this part of your answer:\n"This works because…"\n\nExplain this part further.' },
  ],
  {
    onText: ({ text }) => show(text),   // the whole answer so far, each time more is written
    signal: controller.signal,          // the Stop button
    modelTier: "complex",               // "Deep". "Fast" is "quick", and "Balanced" passes none
    cache: false,                       // a chat turn is asked afresh every time
    tools: [notionSearch, notionFetch], // with "Look in my Notion" ticked. The web has two more
  },
);
```

What follows from how `sample` works shapes most of `llm.js`:

- **It remembers nothing.** Claude sees only what this one call passes. That
  is why the page keeps the conversation, and sends the turns on the path
  with every question.
- **There is no system prompt.** The roles are `user` and `assistant` only,
  and the list starts and ends on a `user` turn. So the instructions travel
  as a leading `user` turn (`rules()`), and the format of an answer, with its
  `@@@` trailer, is asked for there.
- **There is a size limit.** All the turns together may be 256 KB of text.
  `turnsFor` trims from the oldest end when a thread outgrows it.
- **It runs on the viewer's account.** The first call asks the viewer to
  allow it, and waits for their answer. Every call spends
  their own Claude usage. No key is in the page, and the author of the page
  pays for nothing.
- **The answer streams.** `onText` is called with the whole text so far, so
  the page draws the answer again as it grows, and holds back a trailer that
  is still being written.
- **The model is a tier, not a name.** `sample.limits()` says which tiers
  this view accepts, and the result says which one answered.
- **Tools are functions of the page.** Each has a name, a description, a
  schema for its input and an `execute` function. Claude sees the first
  three and decides whether to call. `execute` runs in the page, and what it
  returns (32 KB at most) goes back to Claude, which then calls again or
  writes the answer. Every such round is another request that reads
  everything again, which is why what one answer may read is limited.
- **A failure is a rejected promise** with a `code`, and with the text that
  had been written, where it may be kept. `LLM.errorText` turns each code
  into words for the reader: not allowed, usage limit reached, declined,
  thread too long.

`use("mcp")` is smaller. It gives `callTool(server, tool, input)`, which
calls one tool of a connector the viewer has added to Claude, with the
viewer's own credentials. The page never sees a token. The page can call only
the tools the artifact declared when it was published, which here are
Notion's `notion-search` and `notion-fetch` and Parallel Search's
`web_search` and `web_fetch`, and the viewer is asked before the first call.
It also gives `listTools()`, which asks the viewer nothing: the page uses it
at load to see which of the two connectors the viewer has, and shows the
other as "not connected". The two capabilities meet inside a tool: Claude
calls the page's `notion_fetch`, and its `execute` calls the connector's
`notion-fetch`.

`use("db")` gives a store of JSON documents that Claude keeps for the
artifact, outside the page. Unlike `localStorage`, a Claude session of the
artifact's owner can write to it from outside, and that is all the page uses
it for. A chat's Claude writes one document to the collection `inbox`
(the comment at the top of `page.html` tells it the fields). `llm.js` listens
to that collection, `LLM.fromInbox` turns a document into turns, and
`app.js` makes a conversation of them whose answers are already there
(`given` on a turn). The artifact is published with a rule that lets only its
owner read or write `inbox`. The store's own rules already refuse a write
from anyone outside the owner's organization, so a visitor to a shared copy
can neither send to it nor see what was sent.

A document of the inbox has these fields. Only `answer` is required:

| Field | What it holds |
| --- | --- |
| `answer` | The answer to study, as Markdown with formulas in LaTeX |
| `question` | The question it answered |
| `earlier` | The turns before it, oldest first: a list of `{ "question", "answer" }` |
| `context` | In place of `earlier`, for a long chat: a summary of what was said before |
| `title` | A title for the conversation. Without one, the first question names it |
| `from` | Where it was sent from |
| `questions` | What `answer` leaves for the reader to answer or decide, one entry for each decision: a list of `{ "quote", "question" }`. `question` is the question said so that it stands alone, with the options and the recommendation the chat had given, 1,500 characters at most. `quote` is the words of the answer where it is put, and is left out for a question the answer only points to |

The sent turns reach Claude as its own earlier answers, on the path like any
other turn. The first of them carries a note from the app: that these
answers were written in another chat, and that what is asked after them is
to be answered in the page's own format. The summary travels in that same
turn. A document may be 256 KiB, and it stays in the store until its
conversation is deleted in the page, so that the owner's other browsers
open it too. Each browser keeps the ids it has opened, and opens a document
once.

The questions a document lists become the conversation's sheet (`sheet` on
the conversation, in `app.js`): one entry per question, with the reader's
answer, reason and state. The page finds each `quote` in the drawn text and
marks it. An entry with no quote, or with one that is not found, has no mark
and is reached from the strip. Only the reader's own actions write to the sheet. Claude's reply
in any thread of the conversation may end with lines such as `answer 3:`
and `why 3:` under the `@@@`, where 3 is the number the question has in
the sheet as Claude is sent it. The page shows each as a proposal with a
button, one for a question. Every question
asked in that conversation is sent with the sheet as it stands, added to
the turn being asked and not kept in it, so no thread goes by an answer
that has since changed.

The first reply in the thread of a question is drawn under the question
itself, which the page keeps on that turn (`lead`). The question is not
part of what Claude wrote there and is not sent as such. A side thread on
words of it is anchored like one on any passage, and its prompt says the
words are from the question, not from Claude's answer.

This describes the runtime as it was in November 2026. It is Claude's, not
this project's, and it may change.

### In the local preview

```mermaid
flowchart LR
  dev["dev.py<br/>serves the files, wraps the page<br/>as Claude does, adds the stand-in"]
  subgraph tab["A browser tab, at localhost:4174"]
    direction TB
    subgraph page["The same page, as separate files"]
      direction TB
      app["app.js"]
      llm["llm.js"]
      store[("localStorage<br/>every conversation")]
      app <--> llm
      app <--> store
    end
    stand["dev-runtime.js<br/>a stand-in for window.claude:<br/>placeholder answers,<br/>made-up Notion and web pages,<br/>a store kept in the browser"]
    llm -- "use('sample')" --> stand
    llm -- "use('mcp')" --> stand
    llm -- "use('db')" --> stand
  end
  cdn["CDNs<br/>MathJax, dagre, fonts"]
  dev --> tab
  cdn -.-> app
```

`dev.py` serves `page.html` and its files as they are, inside the same small
document skeleton Claude puts around a published page, and adds one script:
`dev-runtime.js`. That script puts a stand-in where the runtime would be,
with the same calls. `use("sample")` writes a placeholder answer in the
format Claude is asked for, and `use("mcp")` plays the Notion and Parallel
Search connectors with made-up pages and search results. `use("db")` is a
store kept in the browser: `?send=sample` in the address has a sample answer
arrive in its inbox, and `claude.deliver({...})` in the console sends any
other. Nothing leaves the machine but the requests to the CDNs.

`app.js` and `llm.js` are the same files in both pictures and cannot tell
which one they are in. So what is seen working locally is the page that gets
published, short of Claude's own answers. The flow tests drive this local
setup, and `/built` serves the built single file with the same stand-in.

### The conversation is a tree

```mermaid
flowchart TD
  q1["1 How does knowledge distillation work?"]
  q2["2 How do I choose the temperature?<br/>typed below answer 1"]
  s1["3 Why is this true?<br/>about a sentence of answer 1"]
  s2["4 Explain further<br/>about the symbol T in a formula of answer 1"]
  s3["5 Explain further<br/>about a box of the diagram in answer 3"]
  q1 --> q2
  q1 -. anchor .-> s1
  q1 -. anchor .-> s2
  s1 -. anchor .-> s3
  classDef onpath stroke-width:3px
  class q1,s1,s3 onpath
```

A conversation is a set of nodes, one per question and its answer. Each node
names its parent. A node that was asked by pointing also has an `anchor`: the
character offsets of the passage in the parent's rendered answer, and whether
it is a passage, a formula, a symbol or a part of a diagram. In a
conversation that was sent with questions, an anchor may also name one of
those questions, or be the check of the reader's answers. A node with an
anchor opens as a thread beside its parent; one without continues the thread
below it. Nothing else distinguishes them, and no branch is the main one.

Claude keeps nothing between calls. So a question is sent with exactly the
turns on its own path to the root: for question 5 above, that is 1, 3 and 5
(the thick boxes), and not 2 or 4. The instructions go first, as an ordinary
turn, because the runtime has no system prompt.

With "Read the other threads" ticked, the other turns go along as well: 2
and 4 above, in a note the page adds to the question, thread by thread, each
with its title and the answer it leaves from. Pages those turns read travel
by name and address only. The note is not kept. The turn keeps the list of
the turns it was shown, and a later question in the same thread gets the
threads afresh, with what was added since marked as new. When the other
threads are too long to send, the oldest answers are cut to their start.

### One question, end to end

```mermaid
sequenceDiagram
  actor R as Reader
  participant A as app.js
  participant L as llm.js
  participant C as Claude, through the runtime
  participant N as Notion or Parallel Search connector
  R->>A: clicks a sentence, presses "Explain further"
  A->>A: adds a node with its anchor, opens the thread beside
  A->>L: ask: the path, the prompt, reader level, tier
  L->>C: the instructions, the turns on the path, the question
  opt "Look in my Notion" or "Search the web" is ticked
    C->>L: notion_fetch(page) or web_fetch(address)
    L->>N: notion-fetch or web_fetch
    N-->>L: the page
    L-->>C: its title and URL, then its text, a long page in parts
  end
  C-->>L: the answer, as it is written
  L-->>A: the text so far
  A-->>R: the answer grows in the thread
  A->>L: parse the finished answer
  L-->>A: prose, diagram, terms, follow-up questions
  A->>A: saves the node in localStorage
```

1. **The click.** `app.js` works out what was pointed at and its offsets in
   the answer's text, makes a node for the question and opens its thread.
2. **The request.** `llm.js` builds the turns: the instructions (`rules()`),
   then each question and answer on the path, then the new question, which
   quotes the passage. If that is more than Claude takes, the oldest turns
   are cut down first.
3. **Notion and the web, when asked for.** The page lends Claude functions
   for this one question: `notion_search` and `notion_fetch` with "Look in my
   Notion" ticked, `web_search` and `web_fetch` with "Search the web" ticked.
   When Claude calls one, the page makes the connector call itself and hands
   back the result. A result may be 32 KB at most, so a long page, of Notion
   or of the web, goes in numbered parts, and Claude asks for the parts it
   needs. One answer reads 180 KB of pages at most. A question asked by
   pointing gets these functions only if it was typed or its thread has
   already read something there.
4. **The answer.** It streams in as text: prose, then optionally one fenced
   `graph` block of relations (`A -> B : label`), then a line `@@@` and a
   trailer of `term:` and `next:` lines. `LLM.parse` separates them.
5. **Drawing.** The prose becomes sentences that can each be pointed at. The
   relations are laid out by dagre and drawn as SVG. Formulas are LaTeX,
   drawn by MathJax as SVG. Terms get their dotted underline, and the `next:`
   lines become the suggestions over the message box.
6. **Keeping.** The node keeps the answer as Claude wrote it, and which
   pages of Notion or the web it read and how much of each. The page is
   drawn again from that every time.

### Why some things are the way they are

- **Offsets, and shadow roots.** A side thread is tied to character offsets
  in the answer's rendered text. Diagrams and formulas are drawn inside
  shadow roots, so that the text of their drawing does not shift those
  offsets. A formula still counts, through its LaTeX source held as hidden
  text, so that it travels with a quoted sentence.
- **Formulas as SVG.** A hosted page may load scripts from a few CDNs only,
  and stylesheets only from Google Fonts. SVG output needs no font files and
  no stylesheet.
- **What Claude read is told again.** Claude does not remember a page from
  one question to the next. Each later question on the path is told every
  page the answers above it read and how much of each, with their text as far
  as 60 KB per answer goes. Of a web search, later questions get what it
  found, by title and address.
- **An address must have been named.** `web_fetch` reads only an address
  that the person, a search result or a page already read has named. Claude
  reads the person's Notion and the open web in the same answer, and an
  address it put together itself could carry the one out to the other.
- **Today's date goes with every question.** It comes from the viewer's
  clock. Without it Claude takes the year its knowledge ends for the
  present, and words a search for that year.
- **A missing connector is found without asking.** Listing the connectors
  prompts nobody, so the page does it at load. A lookup whose connector is
  not there is not lent to Claude at all.
- **Asking about a symbol.** MathJax's drawing and its MathML are walked side
  by side to find each symbol, and the symbol's LaTeX is rebuilt from the
  MathML, so that the question can name it.

`CLAUDE.md` is the fuller account: the data model, the limits on what is
read and carried over, and the things that have bitten. It is written for
Claude Code sessions and is also the best map of the code for a person.

## The local preview, for work on the interface

This is not a way to use the app. The local page never calls Claude: a
stand-in answers in its place, with placeholder text. It is there to build
and test the interface, every gesture and every awkward path, without
spending anything. So it needs no API key and no Claude account, only
Python 3, and nothing is installed.

```bash
python3 live/dev.py
```

Then open http://localhost:4174/.

The first view is a worked example with real content. Anything you ask after
that gets the stand-in's placeholder. The page fetches MathJax, the diagram
layout library and its fonts from CDNs, so it needs the network.

Words in a question steer the stand-in, for trying the awkward paths:

| In the question | The stand-in |
| --- | --- |
| `#math` | answers with formulas of every kind |
| `#abbr` | uses an abbreviation, defined with what its letters stand for |
| `#long` | writes a much longer answer |
| `#slow` | thinks for five seconds first |
| `#error` | fails part-way |
| `#refuse` | declines to answer |
| `#deny` | behaves as if Claude had not been allowed |
| `notion` | uses the Notion functions (`#parts` or `#skim` with it: a long page, read whole or only its start) |
| `#web` | searches the web and reads the first result, both made up (a web address in the question is read instead) |

`?missing=web` or `?missing=notion` in the page's address plays a viewer who
has not added that connector. `?visitor&missing=sample` plays a visitor to
someone else's copy, where Claude cannot be asked: the page tells them to
make a copy of their own. `?missing=sample` alone is the owner of a copy
that was published without `sample`, whom a copy would not help: they are
told to publish it again.

The inbox has a stand-in too, a store kept in the browser:

| In the page's address | What it plays |
| --- | --- |
| `?send=sample` | a sample answer, with a summary, arrives a moment after the page loads |
| `?send=questions` | a sample answer that asks the reader four questions, the last of them one it only points to |
| `?missing=db` | a copy published without the store: no inbox |
| `?visitor` | a viewer who is not the owner of the copy: the inbox reads empty |

`claude.deliver({ answer: "…" })` in the browser's console sends any other
document, as a Claude chat would. In the thread of a question, "What would
you pick?" makes the stand-in propose an answer, and so does `#offer` in a
typed message. `#offer:1,3` in any thread of that conversation makes it
propose answers to questions 1 and 3.

## Tests

```bash
npm test
```

This runs the parsing tests, the Notion tests, the web tests, the inbox
tests, the sheet tests, the threads tests and a static check (ESLint, if one
is installed; skipped otherwise).
It needs Node and installs nothing.

The flow tests click through the real page against the stand-in. They run in
a browser: start the preview server and open http://localhost:4174/test. A
full run takes a few minutes. Every action a thread offers is run in
every kind of thread (main, passage, formula, symbol, diagram part, a
question of a sent answer, the check of the answers).

[live/TESTING.md](live/TESTING.md) has the details.

## Layout

    live/                 the app
      page.html           the page, in the form Claude publishes
      styles.css
      llm.js              all that talks to Claude: instructions, prompts,
                          calls, the parsing of what comes back, and the
                          inbox
      app.js              the rest
      dev-runtime.js      the stand-in for Claude, for local work only
      dev.py              the local preview server
      build.py            writes the one file that is published
      test/, TESTING.md   the tests
    docs/                 the demo recording and the screenshots above, and
                          design-questions.md: the design of the questions
                          feature and the decisions made since
    index.html, app.js, content.js, styles.css
                          the first mock, with canned content and no model.
                          Superseded, and kept for the record.

No framework and no build step beyond `build.py`, which puts the files
together.

## Related work

Asking a side question about a highlighted passage, and keeping the branches
as a tree, is not new. Some of the closest work:

- [Sensecape](https://arxiv.org/abs/2305.11483) (UIST '23): exploring a topic
  with an LLM on a canvas with a hierarchy.
- [Graphologue](https://arxiv.org/abs/2305.11473) (UIST '23): LLM answers
  turned into interactive node-link diagrams.
- [ScholarPhi](https://arxiv.org/abs/2009.14237) (CHI '21): definitions of
  terms and symbols, in place, in scientific papers.
- [AI margin notes](https://arxiv.org/abs/2509.09840): notes anchored to
  selected text in a document reader.
- [Conversations in Space](https://arxiv.org/abs/2605.15848): a chat with a
  canvas of branches, studied in everyday use.

What this prototype tries is to have a passage, a formula, a single symbol
and a part of a diagram all askable in the same way, in generated answers,
while the page stays a plain chat. The list is from a short survey in
November 2026 and is not complete.

## Status

A prototype, built to find out whether this shape of conversation helps.
I have been using it on real questions and work on daily basis, which has
been helping me a lot, but it has had no user study.

## License

[MIT](LICENSE)
