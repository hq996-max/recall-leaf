// Picture grid and coverable study text.
function visual(c,img) {
  if (!c.view) return '<img alt="' + esc(c.alt) + '" src="' + esc(img.src) + '">';
  const [x,y,w,h,width,height] = c.view;
  return '<svg role="img" aria-label="' + esc(c.alt) + '" width="100%" height="100%" viewBox="0 0 ' + w + ' ' + h + '">' +
    '<svg width="' + w + '" height="' + h + '" overflow="hidden"><image width="' + width + '" height="' + height +
    '" x="-' + x + '" y="-' + y + '" href="' + esc(img.src) + '"/></svg></svg>';
}
function readPage() {
  const q = item(), count = q.cards.length;
  const grid = count === 1 ? 'solo' : count === 2 ? 'pair' : count === 3 ? 'three' : '';
  const images = q.cards.map((c, i) => {
    const img = deck().images[c.image];
    const photo = img ? btn('zoom',visual(c,img) + '<span class="zoom">' + icon('zoom',15) + '</span>', 'picture' + (img.fit ? ' fit' : ''), idx(i) + ' aria-label="放大图片，' + esc(c.alt) + '" aria-haspopup="dialog"') : '';
    return '<figure class="' + (img ? '' : 'textonly') + '">' + photo + '<figcaption><h3 class="label"><b>' + num(i + 1) + '</b>' + esc(c.label) + '</h3><p>' + esc(c.text) + '</p></figcaption></figure>';
  }).join('');
  const left = '<div class="left"><p class="scene">' + esc(q.scene) + '</p><div class="figures ' + grid + '">' + images + '</div><div class="note">' + icon('lamp',19) + '<p>' + esc(q.note) + '</p></div></div>';
  const toggle = btn('hide',icon(hidden ? 'eye' : 'hide',19), 'icon-btn','aria-label="' + (hidden ? '显示' : '遮住') + '答案和提示"');
  const copy = hidden ? btn('hide','点一下，核对原句','reveal') : '<p class="copy">' + copySentence(q) + '</p>' + memory();
  return '<div class="spread">' + left + '<aside class="right leaf"><div class="bar">' + origin() + toggle + '</div>' + copy + goBtn(1,'开始填空') + '</aside></div>';
}
