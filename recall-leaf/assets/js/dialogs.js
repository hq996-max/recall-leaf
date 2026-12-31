// Native modal for changing books, reading sources and zooming.
function credit(img) {
  return '<div class="credit">' + link(img.url,img.title) + ' · ' + esc(img.author) + ' · ' + link(img.licenseUrl,img.license) +
    (img.change ? ' · ' + esc(img.change) : '') + '</div>';
}
function openDialog(title, body, cl = '') {
  $('modalTitle').textContent = title;
  $('modal').className = cl;
  $('modalBody').innerHTML = body;
  if (!$('modal').open) $('modal').showModal();
  $('modalBody').scrollTop = 0;
}
function sources() {
  const q = item();
  const refs = q.refs.map(s => '<li>' + link(s.url,s.title) + '</li>').join('');
  const images = [...new Set(q.cards.filter(c=>c.image).map(c=>c.image))].map(k =>
    '<li>' + q.cards.filter(c=>c.image===k).map(c=>esc(c.label)).join(' · ') + credit(deck().images[k]) + '</li>').join('');
  openDialog('资料来源','<div class="refs">' + origin() + '<h3>讲解参考</h3><ul>' + refs + '</ul>' +
    (images ? '<h3>图片出处与授权</h3><ul>' + images + '</ul>' : '') + '<p class="support">外部资料需联网打开。' + esc(deck().notice || '') + '</p></div>');
}
function directory(k = bi) {
  const selector = books.length === 1 ? '' : '<select class="bookselect" id="bookList" aria-label="切换科目">' +
    books.map((b,i) => '<option value="' + i + '" ' + (i === k ? 'selected' : '') + '>' + esc(b.title) + '</option>').join('') + '</select>';
  const buttons = books[k].items.map((q,i) => {
    const s = states[key(k,i)] || {}, current = bi === k && qi === i;
    const done = s.mastered ? '默写一致' : s.pick?.complete ? '已填对' : (Array.isArray(s.pick?.picks) && s.pick.picks.some(Boolean)) || s.draft ? '练习中' : '';
    return btn('open','<small>' + num(i+1) + '</small><span>' + esc(q.title) + '</span><b>' + done + '</b>' + icon(current ? 'book' : 'next',16),
      'directory-btn' + (current ? ' current' : ''),idx(i) + ' data-book="' + k + '"' + (current ? ' aria-current="true"' : ''));
  }).join('');
  openDialog('题目目录',selector + buttons);
  if (k === bi && books[k].items.length > 10) document.querySelector('.directory-btn.current')?.scrollIntoView({block:'nearest'});
}
function zoom(i) {
  const c = item().cards[i], img = deck().images[c.image];
  openDialog(c.label,'<figure><img src="' + esc(img.src) + '" alt="' + esc(c.alt) + '"><figcaption>' + esc(c.text) + '</figcaption></figure>' + credit(img),'zoomed');
}
