// Normalization, optional prefix, exact mode and bounded character diff.
// Ignore spacing and ordinary sentence separators. Preserve case, signs,
// decimal points, ratios, exponents and units in quantitative subjects.
function characters(input,strict=false) {
  const raw = Array.from(strict ? input : input.normalize('NFC'));
  const chars = raw.map(c => strict ? c : c.replace(/[！-～]/, v=>String.fromCharCode(v.charCodeAt(0)-65248)));
  return chars.map((c,i) => {
    let keep=true;
    if (!strict) {
      if (/\s/u.test(c)) keep=false;
      else if (/[、。;,]/.test(c)) keep=!/[、。]/.test(c) && /\d/.test(chars[i-1]) && /\d/.test(chars[i+1]);
      else if (c==='.') keep=/[0-9a-zA-Z]/.test(chars[i+1]||'');
    }
    return {raw:raw[i], token:c, keep};
  });
}
function tokenize(input,strict=false) {
  return characters(input,strict).filter(c=>c.keep).map(c=>c.token);
}
function stripPrefix(q,draft) {
  const prefix = q.prefix || '';
  let text = q.strict ? draft : draft.trim();
  if (prefix && (q.strict ? text.startsWith(prefix) : text.replace(/:/g,'：').startsWith(prefix.replace(/:/g,'：')))) text = text.slice(prefix.length);
  return text;
}

function gradeText(q,draft) {
  const expected = q.answer.slice((q.prefix||'').length);
  return tokenize(stripPrefix(q,draft),q.strict).join('') === tokenize(expected,q.strict).join('');
}

function diffRuns(expected, typed, strict=false) {
  const a = tokenize(expected,strict), b = tokenize(typed,strict);
  if (a.length * b.length > 600000 || a.length > 2000 || b.length > 2000) return [];
  const dp = Array.from({length:a.length+1}, () => new Uint16Array(b.length+1));
  for (let i=a.length-1; i>=0; i--) for (let j=b.length-1; j>=0; j--)
    dp[i][j] = a[i] === b[j] ? 1+dp[i+1][j+1] : Math.max(dp[i+1][j], dp[i][j+1]);
  let i=0, j=0;
  const runs=[];
  function push(kind,c) {
    if (runs.length && runs[runs.length-1].kind===kind) runs[runs.length-1].text+=c;
    else runs.push({kind,text:c});
  }
  while (i<a.length || j<b.length) {
    if (i<a.length && a[i] === b[j]) { push('same',a[i++]); j++; }
    else if (j<b.length && (i===a.length || dp[i][j+1] >= dp[i+1][j])) push('extra',b[j++]);
    else push('missing',a[i++]);
  }
  return runs;
}
