// Source labels, memory prompts and intact chunks shared across views.
const pill = (name, label) => '<span class="eyebrow">' + icon(name) + label + '</span>';
function origin() {
  const q = item();
  const page = Number.isInteger(q.page) ? '第 ' + q.page + ' 页' : q.page;
  return pill('mark', esc(q.kind) + (page ? '<span>· ' + esc(page) + '</span>' : ''));
}
const memory = () => '<div class="memory">' + pill('lamp','记忆提示') + '<p>' + esc(item().memory) + '</p></div>';
const goBtn = (n, label) => btn('mode', label + icon('forward'), 'primary', idx(n));
const shift = name => $('study').querySelector('[data-do="' + name + '"]')?.focus({preventScroll:true});
// Bind punctuation to the term it follows, including when the term is blank.
function spaced(q, render) {
  const parts = q.parts.slice();
  const content = q.blanks.map((b,i) => {
    const after = (parts[i+1].match(/^[、，。；：！？,.;:!?]+/u) || [''])[0];
    parts[i+1] = parts[i+1].slice(after.length);
    return esc(parts[i]) + '<span class="unit">' + render(b,i) + esc(after) + '</span>';
  }).join('');
  return '<span class="prefix">' + esc(q.prefix || '') + '</span>' + content + esc(parts.at(-1));
}
function copySentence(q) {
  return q.strict ? esc(q.answer) : spaced(q,b=>esc(b.text));
}
