// Per-book progress, safe persistence fallback and direct demo links.
const storeKey = 'recall-leaf:1:' + books.map(d => d.id + '@' + d.version).join('.');
const read = () => { try { return JSON.parse(localStorage.getItem(storeKey)) || {}; } catch { return {}; } };
const progress = read();
const states = progress.states && typeof progress.states === 'object' ? progress.states : {};
const validIndex = (n, length) => Number.isInteger(n) && n >= 0 && n < length;
let bi = validIndex(progress.book, books.length) ? progress.book : 0;
let qi = validIndex(progress.index, books[bi].items.length) ? progress.index : 0;
let mode = validIndex(progress.mode, 3) ? progress.mode : 0;
let hidden = false;
function routeToQuestion() {
  const match = /^#(?:([a-z0-9_-]+)\/)?q(\d+)(?:-(read|pick|type))?$/i.exec(location.hash);
  if (!match) return false;
  const target = match[1] ? books.findIndex(d => d.id === match[1]) : 0;
  if (target < 0 || !validIndex(+match[2] - 1, books[target].items.length)) return false;
  bi = target;
  qi = +match[2] - 1;
  mode = Math.max(0, ['read','pick','type'].indexOf(match[3]));
  hidden = false;
  try { history.replaceState(null, '', location.pathname + location.search); } catch {}
  return true;
}
routeToQuestion();
const deck = () => books[bi], item = () => deck().items[qi];
const key = (b = bi, q = qi) => b + '/' + q;
function state() {
  const current = states[key()];
  if (!current || typeof current.draft !== 'string' || !['', 'check', 'reveal'].includes(current.result))
    states[key()] = {draft:'',result:'',mastered:false};
  const s = states[key()];
  if (s.pick && !validAttempt(item(),s.pick)) delete s.pick;
  return s;
}
const answer = () => item().answer.slice((item().prefix || '').length);
function save() {
  try { localStorage.setItem(storeKey, JSON.stringify({book:bi,index:qi,mode,states})); }
  catch { /* In a private viewer the current tab still works. */ }
}
