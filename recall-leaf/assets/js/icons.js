// Line icons. The button or adjacent text supplies the accessible name.
const svg = {
  prev:'M15 5l-7 7 7 7', next:'M9 5l7 7-7 7', down:'M6 9l6 6 6-6',
  directory:'M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1',
  forward:'M4 12h16m-6-6 6 6-6 6',
  close:'M6 6l12 12M18 6 6 18',
  book:'M12 6Q8 3 2 5v14q5-2 10 1 5-3 10-1V5q-6-2-10 1v14',
  cloze:'M4 5h16M4 12h3m4 3h9M4 20h16M11 10v1m9-1v1',
  keys:'M4 5h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2M6 9h.1M10 9h.1M14 9h.1M18 9h.1M6 12h.1M10 12h.1M14 12h.1M18 12h.1M8 15h8',
  eye:'M2 12q10-15 20 0-10 15-20 0ZM15 12a3 3 0 1 0-6 0 3 3 0 1 0 6 0',
  hide:'M3 3l18 18M9 5q7-2 13 7l-3 4M15 19Q8 21 2 12l3-4M9 10q-1 6 5 5',
  lamp:'M9 17q0-2-2-4a7 7 0 1 1 10 0q-2 2-2 4ZM10 21h4M12 17v-6m-2-1 2 2 2-2',
  mark:'M6 4q0-1 1-1h10q1 0 1 1v17l-6-4-6 4Z',
  zoom:'M4 10V4h6M14 4h6v6M20 14v6h-6M10 20H4v-6',
  link:'M10 7l2-2a5 5 0 1 1 7 7l-2 2M14 17l-2 2a5 5 0 1 1-7-7l2-2M8 16l8-8',
  check:'M4 12l5 5L20 6', reset:'M4 10a8 8 0 1 1 1 7M4 4v6h6',
  cue:'M4 5h16M4 11h10M4 17h6M20 13l-5 7-1-4-4-1Z',
  pen:'M4 16 16 4q2-2 4 0t0 4L8 20l-5 1 1-5M14 6l4 4'
};
const icon = (id, size = 18, cls = '') => '<svg class="' + cls + '" aria-hidden="true" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="' + svg[id] + '"/></svg>';
