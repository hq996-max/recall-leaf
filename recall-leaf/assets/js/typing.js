// Draft, reveal, corrections and word-by-word feedback.
const entered = () => stripPrefix(item(),state().draft);
const same = () => gradeText(item(),state().draft);
const tokens = input => tokenize(input,item().strict);
function diff(expected,typed) {
  const strict=item().strict, stream=characters(expected,strict);
  const runs=diffRuns(expected,typed,strict);
  let index=0;
  function separators() {
    let out='';
    while(index<stream.length && !stream[index].keep) out+=stream[index++].raw;
    return esc(out);
  }
  if (!runs.length) return '';
  return runs.map(run=>{
    const before=separators();
    if (run.kind==='extra') return before+'<del>'+esc(run.text)+'</del>';
    const text=Array.from(run.text,()=>separators()+esc(stream[index++].raw)).join('');
    return before+(run.kind==='missing'?'<mark>'+text+'</mark>':text);
  }).join('')+separators();
}
function typePage() {
  const q = item(), s = state(), comparing = s.result === 'check', show = s.result !== '';
  const right = comparing && same(), explanation = '可省略题签。';
  const field = '<label for="draft" class="status"><strong>凭记忆写下完整答案</strong><span id="length">' + Array.from(s.draft).length + ' 字</span></label>' +
    '<textarea id="draft" rows="4" autocomplete="off" autocorrect="off" spellcheck="false" autocapitalize="off" aria-describedby="rules" placeholder="' + esc(q.prefix || '从第一个要点开始写…') + '"></textarea>';
  const tools = '<div class="tools"><small class="shortcut">Ctrl / ⌘ + Enter 核对</small><div class="buttons">' +
    btn('reveal', show ? '收起答案' : '看答案','secondary') + btn('compare','核对答案' + icon('check'),'primary',s.draft.trim() ? '' : 'disabled') + '</div></div>';
  const rules = '<p class="support" id="rules">' + (q.prefix ? explanation : '') + (q.strict ? '严格逐字核对，保留空白和标点。' : '忽略空格和常用句读，保留大小写、数字和运算符。') + '结果仅供自查。</p>';
  let feedback = '', panel = '';
  if (comparing) {
    const result = diff(answer(), entered());
    feedback = '<div class="feedback"><p class="result' + (right ? '' : ' warn') + '">' +
      (right ? '与答案一致，可以换下一题了。' : result ? '底色标出漏写的字，删除线标出多写的字。' : '与答案有差异，请逐句对照。') +
      '</p>' + (!right && result ? '<p class="corrective">' + result + '</p>' : '') + '</div>';
  }
  if (show) {
    panel = origin() + '<p class="copy">' + copySentence(q) + '</p>';
    if (comparing && !right) {
      const input = tokens(entered()).join('');
      panel += '<p class="support">逐项查漏，顺序与用字请看原句。</p><ul class="checklist">' + q.blanks.map(b => {
        const found = input.includes(tokens(b.text).join(''));
        return '<li class="' + (found ? '' : 'missing') + '">' + icon(found ? 'check' : 'close',16) + '<span>' + esc(b.text) + '</span><span class="sr">' + (found ? '已出现' : '未完整出现') + '</span></li>';
      }).join('') + '</ul>';
    }
    panel += '<div class="action">' + btn('rewrite',icon('reset',16) + '重写','subtle') +
      (qi+1<deck().items.length ? btn('next','下一题' + icon('forward'),'primary') : btn('directory','题目目录','primary')) + '</div>';
  } else {
    panel = pill('pen','默写提示') + '<h2 class="cue">回想填空里的 ' + q.blanks.length + ' 处关键词。</h2>' +
      '<p class="plain">先试着写全。卡住时，看看下面的提示。</p>' +
      (s.hint ? '<div style="margin-top:18px">' + memory() + '</div>' : '') +
      btn('hint', s.hint ? '收起提示' : icon('lamp',17)+'给我一点提示','secondary','style="margin-top:20px"');
  }
  return '<div class="spread" id="typing"><div class="left work">' + field + tools + feedback + rules + '</div><aside class="right leaf">' + panel + '</aside></div>';
}
function checkText() {
  if (!state().draft.trim()) { $('draft').focus(); return; }
  state().result = 'check';
  state().mastered = same();
  update();
  announce(state().mastered ? '与答案一致' : '有差异，请对照答案');
  document.querySelector('.feedback').scrollIntoView({block:'nearest'});
}
