// Pure quiz transitions. No DOM access or storage reads.
// An option order lives with the attempt, even after a refresh.
function shuffled(values) {
  const a = values.slice();
  for (let i=a.length-1; i>0; i--) {
    const j = Math.floor(Math.random() * (i+1));
    [a[i],a[j]] = [a[j],a[i]];
  }
  return a;
}
function createAttempt(q) {
  const n = q.blanks.length;
  let last = -1;
  const order = q.blanks.map(b => {
    const candidates = shuffled(b.wrong);
    let k = Math.floor(Math.random() * (candidates.length + 1));
    if (k === last) k = (k + 1 + Math.floor(Math.random() * candidates.length)) % (candidates.length+1);
    last = k; candidates.splice(k,0,b.text);
    return candidates;
  });
  return {order, at:0, picks:Array(n).fill(''), missed:Array(n).fill(false), complete:false};
}
function advanceAttempt(q,a) {
  const n = a.picks.length;
  for (let offset = 1; offset <= n; offset++) {
    const i = (a.at + offset) % n;
    if (a.picks[i] !== q.blanks[i].text) { a.at = i; return; }
  }
  a.complete = true;
}

function answerSlot(q, attempt, choice) {
  const at = attempt.at;
  if (attempt.complete || !Number.isInteger(choice) || choice<0 || choice>=attempt.order[at].length) return null;
  attempt.picks[at] = attempt.order[at][choice];
  const correct = attempt.picks[at] === q.blanks[at].text;
  if (correct) advanceAttempt(q,attempt);
  else attempt.missed[at] = true;
  return correct;
}

function missedOnly(q, old) {
  const fresh = createAttempt(q);
  fresh.at = Math.max(0,old.missed.indexOf(true));
  fresh.picks = old.picks.map((p,j) => old.missed[j] ? '' : p);
  return fresh;
}
function validAttempt(q,a) {
  if (!Number.isInteger(a.at) || a.at < 0 || a.at >= q.blanks.length) return false;
  if (![a.picks,a.order,a.missed].every(list=>Array.isArray(list) && list.length === q.blanks.length)) return false;
  return q.blanks.every((b,i) => {
    const options = a.order[i];
    return Array.isArray(options) && options.length === b.wrong.length+1 &&
      [b.text,...b.wrong].every(s=>options.includes(s)) &&
      (a.picks[i] === '' || options.includes(a.picks[i])) &&
      (!a.complete || a.picks[i] === b.text) && typeof a.missed[i]==='boolean';
  });
}
