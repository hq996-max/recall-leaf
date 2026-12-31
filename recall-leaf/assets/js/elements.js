// Shared DOM helpers. All data-bound strings pass through esc().
const $ = id => document.getElementById(id);
const books = JSON.parse($('decks').textContent);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const num = n => String(n).padStart(2, '0');
const btn = (action, html, cls = 'secondary', more = '') => '<button class="' + cls + '" data-do="' + action + '" ' + more + '>' + html + '</button>';
const idx = i => 'data-index="' + i + '"';
const link = (url, label) => '<a href="' + esc(url) + '" rel="noopener noreferrer" target="_blank">' + esc(label) + ' ↗</a>';
const announce = message => { $('announce').textContent = message; };
const names = ['图解', '选词填空', '打字默写'];
const modes = ['book', 'cloze', 'keys'];
