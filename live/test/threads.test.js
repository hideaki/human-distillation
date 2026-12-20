// Threads tests: a question asked with "Read the other threads" ticked. What
// Claude is told of the rest of the conversation, what is cut when it is too
// long, where the note stands in the turn, what a later question is told,
// and what is kept with the answer. No browser, no dependencies.
//   Run:  node --test live/test/threads.test.js

'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { llm } = require('./extract.js');

const LLM = llm();
const bytes = s => new TextEncoder().encode(s).length;

const turn = (id, seq, q, a, more) => ({ id, seq, q, a, back: false, fresh: false, pages: [], ...more });
const FIRST = 'How should the cache work?';
// Three threads beside the path: one on a passage, one on a symbol inside
// that thread, and a second way on from the first answer.
const TREE = {
  since: false,
  threads: [
    {
      id: 'n1', title: 'stale reads are acceptable', kind: 'passage', on: 'stale reads are acceptable\nfor a few seconds', from: { q: FIRST, title: '' },
      turns: [turn('n1', 1, 'Explain further', 'Because a write is rare.'), turn('n4', 4, 'And for how long?', 'A few seconds.')],
    },
    {
      id: 'n2', title: '$\\tau$', kind: 'symbol', on: 'the symbol $\\tau$ in $$t < \\tau$$', from: { q: 'Explain further', title: 'stale reads are acceptable' },
      turns: [turn('n2', 2, 'Explain further', 'It is the time to live.')],
    },
    {
      id: 'n3', title: 'Why not a queue?', kind: 'branch', on: '', from: { q: FIRST, title: '' },
      turns: [turn('n3', 3, 'Why not a queue?', 'A queue adds a retry to own.')],
    },
  ],
};
const HEAD = '\n\n(The app added this note. I ticked "Read the other threads", so here is the rest of this conversation as it stands now: every thread that is not on the path above. Each begins with a line "---" that gives its title in quotation marks and says where it leaves from. In it "Me:" is what I asked and "You:" is what you answered there.';
const END = '--- End of the other threads.)';

test('the note holds every other thread: its title, where it leaves from, and its turns', () => {
  const note = LLM.treeNote(TREE, 100000, {});
  assert.equal(note.text, [
    HEAD,
    '--- “stale reads are acceptable”: about this part of your answer to “How should the cache work?” above: "stale reads are acceptable for a few seconds"',
    'Me: Explain further',
    'You: Because a write is rare.',
    'Me: And for how long?',
    'You: A few seconds.',
    '--- “$\\tau$”: about the symbol $\\tau$ in $$t < \\tau$$, in your answer to “Explain further” in the thread “stale reads are acceptable”',
    'Me: Explain further',
    'You: It is the time to live.',
    '--- “Why not a queue?”: goes on from your answer to “How should the cache work?” above',
    'Me: Why not a queue?',
    'You: A queue adds a retry to own.',
    END,
  ].join('\n'));
  assert.deepEqual([note.turns, note.cut], [['n1', 'n4', 'n2', 'n3'], []]);
});

test('each kind of thread says what it hangs on, and a thread with no finished turn is left out', () => {
  const one = (kind, on, from) => LLM.treeNote({ threads: [{ id: 'a', title: 'T', kind, on, from: from || { q: FIRST, title: '' }, turns: [turn('a', 1, 'Q', 'A')] }] }, 100000, {}).text.split('\n')[3];
  assert.equal(one('formula', '$$E = mc^2$$'), '--- “T”: about this formula in your answer to “How should the cache work?” above: $$E = mc^2$$');
  assert.equal(one('part', 'Cache'), '--- “T”: about this part of the diagram in your answer to “How should the cache work?” above: "Cache"');
  assert.equal(one('ask', 'Will the file leave your team?'), '--- “T”: about this question your sent answer asks me: "Will the file leave your team?"');
  assert.equal(one('check', 'Your answers'), '--- “T”: the check of my answers to the questions your sent answer asks me');
  // An answer that was sent here may have come with no question.
  assert.equal(one('branch', '', { q: '', title: '' }), '--- “T”: goes on from the answer that came with no question above');
  // A turn in which the reader explained the thread back, and one with no question.
  const odd = LLM.treeNote({ threads: [{ id: 'a', title: 'T', kind: 'branch', on: '', from: { q: FIRST, title: '' }, turns: [turn('a', 1, 'It keeps copies.', '**Right:** yes.', { back: true }), turn('b', 2, '', 'Sent with no question.')] }] }, 100000, {}).text;
  assert.ok(odd.includes('\nMe, explaining it back: It keeps copies.\nYou: **Right:** yes.\nYou: Sent with no question.\n' + END));
  assert.deepEqual(LLM.treeNote({ threads: [{ id: 'a', title: 'T', kind: 'branch', on: '', from: { q: FIRST, title: '' }, turns: [] }] }, 100000, {}), { text: '', turns: [], cut: [] });
  assert.deepEqual(LLM.treeNote(null, 100000, {}), { text: '', turns: [], cut: [] });
});

test('a note that is too long has its oldest answers cut to their start, then left out, and says so', () => {
  const long = n => `Answer ${n}. ` + 'It goes on for a while. '.repeat(100);
  const tree = { threads: [{ id: 'a', title: 'T', kind: 'branch', on: '', from: { q: FIRST, title: '' }, turns: [1, 2, 3, 4].map(n => turn('n' + n, n, 'Question ' + n, long(n))) }] };
  const whole = LLM.treeNote(tree, 100000, {});
  assert.deepEqual(whole.cut, []);
  assert.ok(!whole.text.includes('To save space'));

  // Room for about half: the two oldest answers go down to their start.
  const half = LLM.treeNote(tree, bytes(whole.text) - 2 * bytes(long(1)) + 2000, {});
  assert.deepEqual([half.turns, half.cut], [['n1', 'n2', 'n3', 'n4'], ['n1', 'n2']]);
  assert.ok(bytes(half.text) <= bytes(whole.text) - 2 * bytes(long(1)) + 2000);
  assert.ok(half.text.includes(' To save space some of the older answers are cut to their start or left out, and say so.\n'));
  assert.ok(/\nMe: Question 1\nYou: Answer 1\. It goes on[^\n]{400,500}… \[The rest of this answer is left out here\.\]\n/.test(half.text));
  assert.ok(half.text.includes('\nMe: Question 3\nYou: ' + long(3) + '\n'), 'a later answer is whole');
  assert.ok(half.text.endsWith(END));

  // Less room: the oldest answers are left out before a later one is.
  const less = LLM.treeNote(tree, 1500, {});
  assert.ok(bytes(less.text) <= 1500);
  assert.ok(less.text.includes('\nMe: Question 1\nYou: [This answer is left out here.]\n'));
  assert.ok(/\nMe: Question 4\nYou: Answer 4\. It goes on[^\n]+… \[The rest of this answer is left out here\.\]\n/.test(less.text));
  // Very little room: every question is still there, and no answer.
  const least = LLM.treeNote(tree, 1000, {});
  assert.deepEqual(least.cut, ['n1', 'n2', 'n3', 'n4']);
  assert.ok(bytes(least.text) <= 1000);
  for (const n of [1, 2, 3, 4]) assert.ok(least.text.includes(`\nMe: Question ${n}\nYou: [This answer is left out here.]\n`));
  // A short answer is not made longer by cutting it.
  const short = LLM.treeNote({ threads: [{ ...TREE.threads[2], turns: [turn('n3', 3, 'Why not a queue?', 'Short.'), turn('n5', 5, 'And then?', long(5))] }] }, 1200, {});
  assert.ok(short.text.includes('\nYou: Short.\n') && short.cut.includes('n5') && !short.text.includes(long(5)));
});

test('what was added since the threads were last read is marked, and only then', () => {
  const marked = s => LLM.treeNote({ since: true, threads: [{ ...TREE.threads[2], turns: [turn('n3', 3, 'Why not a queue?', 'A queue adds a retry to own.'), turn('n6', 6, 'Who owns it?', 'The writer.', { fresh: s })] }] }, 100000, {}).text;
  assert.ok(marked(true).includes(' What is marked "(new)" was added or rewritten after you last read the threads.\n'));
  assert.ok(marked(true).includes('\nMe: Why not a queue?\nYou: A queue adds a retry to own.\nMe (new): Who owns it?\nYou: The writer.\n'));
  assert.ok(marked(false).includes(' Nothing in them has changed since you last read them.\n'));
  assert.ok(!marked(false).includes('(new)'));
  // The first time the threads are read, nothing is said of it.
  assert.ok(!LLM.treeNote(TREE, 100000, {}).text.includes('since you last read'));
});

test('the pages another thread read are named, with their addresses and without their text', () => {
  const notion = { kind: 'page', state: 'done', title: 'Handover', url: 'https://www.notion.so/handover', text: 'THE TEXT OF THE PAGE', parts: [1], of: 3 };
  const web = { kind: 'page', state: 'done', from: 'web', title: 'A post', url: 'https://example.org/post', text: 'THE TEXT OF THE POST', whole: true };
  const tree = { threads: [{ ...TREE.threads[2], turns: [turn('n3', 3, 'Why not a queue?', 'A queue adds a retry to own.', { pages: [notion, web] })] }] };
  const off = LLM.treeNote(tree, 100000, {}).text;
  assert.ok(off.includes('\nYou: A queue adds a retry to own.\n[Pages read for it: “Handover” (https://www.notion.so/handover): only part 1 of 3 read; “A post” (https://example.org/post): read whole]\n'));
  assert.ok(!off.includes('THE TEXT'));
  assert.ok(off.includes(' Where a turn read pages of my Notion or of the web, a line names them with their addresses. Their text is not here.'
    + ' If a question needs a page of my Notion, say that it is not in front of you now, and that I can ask again with "Look in my Notion" ticked.'
    + ' If a question needs a page of the web, say that it is not in front of you now, and that I can ask again with "Search the web" ticked.\n'));
  // With a lookup lent for this question, its pages may be read again.
  const lent = LLM.treeNote(tree, 100000, { notion: true, web: true }).text;
  assert.ok(lent.includes(' A page of my Notion you may read again with notion_fetch. A page of the web you may read again with web_fetch.\n'));
  // Only the kinds that were read are spoken of.
  const only = LLM.treeNote({ threads: [{ ...TREE.threads[2], turns: [turn('n3', 3, 'Q', 'A', { pages: [web] })] }] }, 100000, { web: true }).text;
  assert.ok(only.includes(' A page of the web you may read again with web_fetch.\n') && !only.includes('A page of my Notion') && !only.includes('"Look in my Notion"'));
});

// ---------- in the turns that are sent ----------

const SHEET = { rev: 1, checked: 0, copied: 0, node: 'root', asks: [{ id: 'q1', q: 'Who will read it?', state: 'answered', answer: 'My team', why: '', from: '', quote: '', start: null, end: null }] };

// What `LLM.ask` sends and gives back. `limit` is the largest prompt.
async function asked(o, limit) {
  const got = [];
  const sample = async turns => { got.push(turns); return { text: 'An answer.\n@@@\nnext: More?', truncated: false }; };
  sample.limits = async () => ({ maxPromptBytes: limit || 262144, tools: { maxCount: 8 } });
  const L = llm({ claude: { use: async name => (name === 'sample' ? sample : null) } });
  const res = await L.ask({ prompt: 'Where does this stand?', history: [{ prompt: FIRST, raw: 'With a time to live.' }], ...o });
  return { turns: got[0], res };
}

test('the note goes with the turn being asked, before the sheet, and the answer keeps which turns it was shown', async () => {
  const { turns, res } = await asked({ tree: TREE, sheet: SHEET, about: null });
  assert.deepEqual(turns.map(t => t.role), ['user', 'user', 'assistant', 'user']);
  assert.equal(turns[1].content, FIRST);
  assert.equal(turns[3].content, 'Where does this stand?' + LLM.treeNote(TREE, 100000, {}).text + LLM.sheetNote(SHEET, null));
  assert.ok(turns[3].content.endsWith(LLM.sheetNote(SHEET, null)), 'the sheet is still the end of the message');
  assert.deepEqual(res.read, { turns: ['n1', 'n4', 'n2', 'n3'], cut: [] });
  // Claude is told what the note is, and to say which thread a point comes from.
  const rules = turns[0].content;
  assert.ok(rules.includes('For this question they have let you read the rest of the conversation too.'));
  assert.ok(rules.includes('say which one, by the title the note gives it, in quotation marks'));
  assert.ok(!rules.includes('and nothing else'), 'it is no longer told that it sees the path alone');
});

test('a question asked without it is sent as it always was', async () => {
  const { turns, res } = await asked({});
  assert.equal(turns[3].content, 'Where does this stand?');
  assert.equal(res.read, null);
  assert.ok(turns[0].content.includes('what you see here is exactly the path that leads to the current question and nothing else'));
  assert.ok(!turns[0].content.includes('rest of the conversation'));
  // Nor does a tree with nothing in it change anything.
  const empty = await asked({ tree: { since: false, threads: [] } });
  assert.equal(empty.turns[3].content, 'Where does this stand?');
  assert.equal(empty.res.read, null);
});

test('a later question is told that an answer above read the threads, and where they are now', async () => {
  const history = [{ prompt: FIRST, raw: 'With a time to live.' }, { prompt: 'Where does this stand?', raw: 'Two threads touch it.', read: true }];
  const told = '\n\n[For this question the other threads of this conversation were shown to you, as they stood then. They are not repeated here. ';
  // Asked with the threads again: they are in the note, as they stand now.
  const again = (await asked({ history, prompt: 'And the queue?', tree: { ...TREE, since: true } })).turns;
  assert.equal(again[3].content, 'Where does this stand?' + told + 'The note at the end of my latest message has them as they stand now.]');
  assert.ok(again[5].content.startsWith('And the queue?' + HEAD + ' Nothing in them has changed since you last read them.\n--- “stale'));
  assert.equal(again[1].content, FIRST, 'a turn that did not read them says nothing of it');
  // Asked without: Claude is to say that they are not in front of it.
  const without = (await asked({ history, prompt: 'And the queue?' })).turns;
  assert.equal(without[3].content, 'Where does this stand?' + told + 'If a question needs them, say that they are not in front of you now, and that I can ask again with "Read the other threads" ticked.]');
  assert.equal(without[5].content, 'And the queue?');
});

test('the note has a share of the prompt: at most 100 KB, and at least 30 KB when the thread itself is long', async () => {
  const filler = (n, times) => ('Sentence number ' + n + ' of a long answer. ').repeat(times || 1000); // about 40 KB
  // Sixteen answers of about 10 KB in the other threads.
  const big = { threads: [{ ...TREE.threads[2], turns: Array.from({ length: 16 }, (_, i) => turn('n' + (i + 1), i + 1, 'Question ' + (i + 1), filler(i + 1, 250))) }] };
  // A short thread and a long tree: the note stops at its limit, oldest answers first.
  const roomy = await asked({ tree: big });
  const note = roomy.turns[3].content.slice('Where does this stand?'.length);
  assert.ok(bytes(note) <= 100000 && bytes(note) > 60000, `the note is ${bytes(note)} bytes`);
  assert.equal(roomy.res.read.turns.length, 16);
  assert.ok(roomy.res.read.cut.includes('n1') && !roomy.res.read.cut.includes('n16'), 'the oldest are cut, the newest is whole');
  // A long thread: the note keeps 30 KB, and the oldest turns of the thread make room.
  const history = Array.from({ length: 8 }, (_, i) => ({ prompt: 'Earlier question ' + i, raw: filler(i) }));
  const tight = await asked({ tree: big, history });
  const all = tight.turns.reduce((a, t) => a + bytes(t.content), 0);
  assert.ok(all <= 262144 - 6000, `the turns are ${all} bytes`);
  const last = tight.turns[tight.turns.length - 1].content;
  assert.ok(bytes(last) > 20000 && bytes(last) <= 100000 + 100, `the last turn is ${bytes(last)} bytes`);
  assert.ok(last.includes('--- End of the other threads.)'));
  assert.ok(tight.turns[1].content.startsWith('(The earliest messages'), 'the thread gave up its oldest turns');
  assert.ok(tight.turns.length > 5, 'and kept the later ones');
});

test('an address that only another thread read may be read again on the web', async () => {
  const page = { kind: 'page', state: 'done', from: 'web', title: 'A post', url: 'https://example.org/post', text: 'x', whole: true };
  const tree = { threads: [{ ...TREE.threads[2], turns: [turn('n3', 3, 'Why not a queue?', 'A queue adds a retry to own.', { pages: [page] })] }] };
  const PARALLEL = { server: 'Parallel Search', authStatus: 'connected', tools: [{ name: 'web_search' }, { name: 'web_fetch' }] };
  let out = null;
  const fetched = [];
  const sample = async (turns, opts) => {
    const ctx = { signal: new AbortController().signal };
    const fetch = opts.tools.find(t => t.name === 'web_fetch');
    out = [await fetch.execute({ url: 'https://example.org/post' }, ctx).catch(e => 'refused: ' + e.message), await fetch.execute({ url: 'https://example.org/another' }, ctx).catch(e => 'refused: ' + e.message)];
    return { text: 'An answer.', truncated: false };
  };
  sample.limits = async () => ({ maxPromptBytes: 262144, tools: { maxCount: 8 } });
  const mcp = {
    listTools: async () => ({ servers: [PARALLEL] }),
    callTool: async (server, tool, input) => { fetched.push(input.urls[0]); return { payload: { results: [{ url: input.urls[0], title: 'A post', excerpts: [], full_content: 'The text of the post.' }], errors: [] } }; },
  };
  const L = llm({ claude: { use: async name => (name === 'sample' ? sample : name === 'mcp' ? mcp : null) } });
  await L.ask({ prompt: 'What did that post say?', history: [], web: true, tree });
  assert.deepEqual(fetched, ['https://example.org/post'], 'only the address the note names is fetched');
  assert.ok(String(out[0]).includes('The text of the post.'));
  assert.ok(String(out[1]).startsWith('refused: This address was not given'));
});
