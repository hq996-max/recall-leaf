// All gesture and shortcut bindings. Do not intercept IME composition.
function act(action, i, button, keyboard) {
  switch (action) {
    case 'next': return go(qi+1);
    case 'prev': return go(qi-1);
    case 'mode': mode=i; hidden=false; draw(true); break;
    case 'sources': sources(); break;
    case 'directory': directory(); break;
    case 'open': go(i,+button.dataset.book); break;
    case 'zoom': zoom(i); break;
    case 'close': $('modal').close(); break;
    case 'hide': hidden=!hidden; update(); shift('hide'); break;
    case 'slot': quiz().at=i; quiz().complete=false; update(); shift('choose');
      document.querySelector('#picking .right').scrollIntoView({block:'nearest'}); break;
    case 'choose': selectChoice(i,keyboard); break;
    case 'skip': advanceAttempt(item(),quiz()); update(); shift(quiz().complete?'mode':'choose'); break;
    case 'resetPick': state().pick=createAttempt(item()); update(); shift('choose'); break;
    case 'retryMissed': {
      state().pick = missedOnly(item(),quiz()); update(); shift('choose'); break;
    }
    case 'hint': state().hint=!state().hint; update(); shift('hint'); break;
    case 'reveal': state().result=state().result?'':'reveal'; update();
      if (state().result) document.querySelector('#typing .right').scrollIntoView({block:'nearest'});
      else $('draft').focus(); break;
    case 'compare': checkText(); break;
    case 'rewrite': Object.assign(state(), {result:'',draft:'',hint:false,mastered:false}); update(); $('draft').focus(); break;
  }
}
document.addEventListener('click',e => {
  const button = e.target.closest('button[data-do]');
  if (button && !button.disabled) act(button.dataset.do,+button.dataset.index,button,e.detail===0);
  if (e.target === $('modal')) {
    const r = $('modal').getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) $('modal').close();
  }
});
document.addEventListener('change',e => {
  if (e.target.id === 'bookList') { directory(+e.target.value); $('bookList').focus(); }
});
document.addEventListener('input',e => {
  if (e.target.id !== 'draft') return;
  const s = state(); s.draft = e.target.value; s.mastered = false;
  $('length').textContent = Array.from(s.draft).length + ' 字';
  document.querySelector('[data-do=compare]').disabled = !s.draft.trim();
  if (s.result === 'check') {
    s.result = 'reveal';
    document.querySelector('.feedback')?.remove();
    document.querySelector('.checklist')?.remove();
    document.querySelector('#typing aside .support')?.remove();
  }
  save();
});
document.addEventListener('keydown',e => {
  if (e.isComposing || e.keyCode === 229 || e.repeat || $('modal').open) return;
  if (e.target.id === 'draft') {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); checkText(); }
    return;
  }
  if (e.ctrlKey || e.altKey || e.metaKey || e.shiftKey) return;
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); go(qi+(e.key==='ArrowRight'?1:-1)); }
  if (mode === 1 && /^[1-4a-d]$/i.test(e.key)) selectChoice(+e.key ? +e.key-1 : 'abcd'.indexOf(e.key.toLowerCase()),true);
});
for (const id of ['prev','next','close']) document.querySelector('[data-do='+id+']').innerHTML = icon(id,20);
document.querySelector('[data-do=sources]').innerHTML = icon('link',15)+'资料与图源';
draw();

window.addEventListener('hashchange',()=>{if(routeToQuestion())draw(true);});
