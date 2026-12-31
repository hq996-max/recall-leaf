// Active gap, options, immediate feedback and retry UI.
const quiz = () => state().pick ||= createAttempt(item());
const solved = (i,a) => a.picks[i] === item().blanks[i].text;
const dot = (i,a) => '<span class="' + (solved(i,a) ? 'done' : a.picks[i] ? 'miss' : '') + '"></span>';
function pickPage() {
  const q = item(), a = quiz(), at = a.at, blank = q.blanks[at], size = q.blanks.length;
  const count = q.blanks.filter((_,i) => solved(i,a)).length;
  const sentence = spaced(q, (b,i) => {
    const selected = a.picks[i], active = i === at && !a.complete;
    const cls = 'slot' + (active ? ' active' : '') + (!selected ? '' : solved(i,a) ? ' filled' : ' invalid');
    const text = selected ? esc(selected) + icon(solved(i,a) ? 'check' : 'close',14) : '<small>' + num(i+1) + '</small>';
    return btn('slot',text,cls,idx(i) + ' aria-pressed="' + active + '" aria-label="第 ' + (i+1) + ' 空，' + esc(selected || '待选择') + '"');
  });
  const startOver = btn('resetPick', icon('reset',16) + '重练','subtle');
  const progressBar = '<div class="pager"><div class="dots" aria-hidden="true">' + q.blanks.map((b,i) => dot(i,a)).join('') + '</div><span class="support" style="margin:0">已填对 ' + count + ' / ' + size + '</span></div>';
  const left = '<div class="left work"><div class="status">' + origin() + startOver + '</div><div class="blanked">' + sentence + '</div>' + progressBar + '</div>';
  const mistakes = a.missed.filter(Boolean).length;
  let right;
  if (a.complete) {
    right = pill('check','全部填对') + '<p class="cue">' + (mistakes ? '有 ' + mistakes + ' 处经过纠正，再回想一遍。' : size + ' 个空，全部一次选对。') + '</p>' + memory() +
      (mistakes ? '<div class="action">' + btn('retryMissed','只练错空','subtle') + '</div>' : '') + goBtn(2,'开始默写');
  } else {
    const picked = a.picks[at];
    const choices = a.order[at].map((choice,i) => {
      const good = picked && choice === blank.text, bad = picked === choice && !good;
      return btn('choose', '<b>' + 'ABCD'[i] + '</b>' + esc(choice) + (good ? icon('check') : bad ? icon('close') : ''), 'choice' + (good ? ' right-choice' : bad ? ' wrong-choice' : ''),idx(i) + ' aria-pressed="' + (picked === choice) + '"');
    }).join('');
    const response = picked ? '<p class="tip">' + (solved(at,a) ? '' : '<strong>选「' + esc(blank.text) + '」。</strong>') + esc(blank.tip) + '</p>' : '';
    right = pill('cloze','第 ' + (at+1) + ' 空 <span>/ ' + size + '</span>') + '<h2 class="cue">' + esc(blank.cue) + '</h2><div class="choices">' + choices + '</div>' + response;
    if (solved(at,a)) right += btn('skip', (count===size ? '查看结果' : '下一空') + icon('forward'),'primary');
  }
  return '<div class="spread" id="picking">' + left + '<aside class="right leaf">' + right + '</aside></div>';
}
function selectChoice(i, keyboard) {
  const a = quiz();
  const ok = answerSlot(item(),a,i);
  if (ok === null) return;
  update();
  const next = item().blanks[a.at];
  announce(!ok ? '再想想。' + next.tip : a.complete ? '全部填对' : '正确。第 ' + (a.at+1) + ' 空，' + next.cue);
  if (keyboard) shift(a.complete ? 'mode' : 'choose');
  if (a.complete) $('picking').scrollIntoView({block:'nearest'});
}
