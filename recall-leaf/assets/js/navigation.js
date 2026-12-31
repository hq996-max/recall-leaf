// Header and active mode rendering.
function draw(focus = false) {
  const d = deck(), q = item();
  document.title = q.title + ' · ' + d.title + ' · BeBayKa';
  $('subject').textContent = d.title;
  $('title').textContent = q.title;
  $('number').textContent = num(qi + 1);
  $('question').textContent = q.question;
  $('notice').textContent = d.notice || '';
  document.querySelector('[data-do=prev]').disabled = qi === 0;
  document.querySelector('[data-do=next]').disabled = qi === d.items.length - 1;
  const nav = document.querySelector('[data-do=directory]');
  nav.innerHTML = icon('directory',17,'list-icon') + num(qi + 1) + '<span class="total">/ ' + num(d.items.length) + '</span>' + icon('down',14);
  nav.setAttribute('aria-label','题目目录，第 ' + (qi + 1) + ' 题，共 ' + d.items.length + ' 题');
  $('switch').innerHTML = modes.map((m,i) => btn('mode', icon(m) + names[i], '', idx(i) + ' aria-pressed="' + (mode === i) + '"')).join('');
  update();
  if (focus) {
    window.scrollTo(0,0);
    $('title').focus({preventScroll:true});
    announce(q.title + '，' + names[mode]);
  }
}
function update() {
  $('study').innerHTML = [readPage, pickPage, typePage][mode]();
  if (mode === 2) $('draft').value = state().draft;
  save();
}
function go(index, book = bi) {
  if (!validIndex(index,books[book].items.length)) return;
  bi = book; qi = index; hidden = false;
  if ($('modal').open) $('modal').close();
  draw(true);
}
