// node test-taller.js — pins EL TALLER's comparison engine and its seams with the archive, on INVENTED text (this repo is
// public: no real title or line ever appears here). Runs the real block out of index.html, then puts each defect back and
// requires the matching check to go red.
const fs = require('fs'), vm = require('vm');
const SRC = fs.readFileSync(__dirname + '/index.html', 'utf8');
function load(src) {
  const a = src.indexOf('/* PZ:MOTOR'), b = src.indexOf('/* /PZ:MOTOR */');
  if (a < 0 || b < a || src.indexOf('/* PZ:MOTOR', a + 1) > 0) throw new Error('PZ:MOTOR must appear exactly once');
  const ctx = {}; vm.createContext(ctx);
  vm.runInContext(src.slice(a, b) + '\nthis.api={pzLimpio,pzRenglones,pzAlinear,pzPalabraAPalabra,pzCortes,pzVersiones};', ctx);
  return ctx.api;
}
const POEMA1 = '---\ntitle: x\nsource: y\n---\n\nThe kettle hums in blue\nand nobody comes to the door\n\nI counted seven spoons\nthe moon is a borrowed coat\n';
const POEMA2 = 'The kettle hums in blue  \nand nobody comes to that door  \n\nI counted seven spoons  \nthe rain is back\n';
const E1 = ['Bridges are promises made of iron.', 'The city of Vell built nine bridges in ten years. Its mayor never crossed one of them. Workers were paid in salt and candles.',
  'Every river remembers its first bridge.', 'My grandmother sold oranges beside the third arch.'].join('\n\n');
const E2 = ['Bridges are promises made of iron.', 'My grandmother sold oranges beside the third arch.',
  'The city of Vell built nine bridges in just ten years. Workers were paid in salt and in candles.', 'A closing thought nobody had before.'].join('\n\n');

function run(api) {
  const bad = [], ok = (n, c) => { if (!c) bad.push(n); };
  const P1 = api.pzRenglones(POEMA1), P2 = api.pzRenglones(POEMA2), R1 = api.pzRenglones(E1), R2 = api.pzRenglones(E2);
  ok('header-stripped', P1[0].t === 'The kettle hums in blue');
  ok('verses-stay-lines', P1.length === 4 && P2.length === 4);
  ok('stanza-kept', P1[2]?.corte === true && !P1[1]?.corte && !P1[0].corte);
  ok('markup-gone', api.pzLimpio('**bold** and *it* \\- 5 \\* 3 [name](http://a.b/c_(d)) snake_case_word ![][image1]\n[image1]: <data:image/png;base64,AAA>').trim() === 'bold and it - 5 * 3 name snake_case_word');
  const cover = (A, B) => { const f = api.pzAlinear(A, B), a = f.map(x => x.a).filter(x => x != null), b = f.map(x => x.b).filter(x => x != null);
    return a.length === A.length && b.length === B.length && a.every((x, i) => x === i) && b.every((x, i) => x === i); };
  ok('nothing-lost-in-align', cover(P1, P2) && cover(R1, R2) && cover(R2, R1) && cover([], R1) && cover(R1, []));
  const f = api.pzAlinear(P1, P2);
  ok('reworded-line-pairs', f.some(x => x.a === 1 && x.b === 1));
  ok('unrelated-lines-do-not-pair', !f.some(x => x.a === 3 && x.b === 3));
  const w = api.pzPalabraAPalabra(P1[1]?.t || '', P2[1]?.t || ''), une = L => L.map(x => x[0]).join('');
  ok('words-rebuild-both-sides', une(w.a) === P1[1]?.t && une(w.b) === P2[1]?.t);
  ok('only-the-word-is-marked', JSON.stringify(w.a.filter(x => x[1]).map(x => x[0])) === '["the"]' && JSON.stringify(w.b.filter(x => x[1]).map(x => x[0])) === '["that"]');
  const rw = api.pzPalabraAPalabra('The old mill of the town stood empty for years, but we liked it.', 'A bright new library of the city opened its doors at last, but we liked it.');
  ok('a-rewritten-stretch-is-one-block', rw.a.filter(x => x[1]).length === 1 && rw.b.filter(x => x[1]).length === 1 && une(rw.b).startsWith('A bright new library of the city') && !rw.a[rw.a.length - 1][1]);
  const cut = api.pzCortes([{ renglones: R1 }], R2).flatMap(g => g.cortes);
  ok('cut-sentence-found', cut.some(c => c.includes('Its mayor never crossed')) && cut.some(c => c.includes('Every river remembers')));
  ok('kept-sentences-not-cut', !cut.some(c => /promises made|grandmother/.test(c)));      // the second MOVED: moved is not cut
  ok('reworded-not-cut', !cut.some(c => /nine bridges|paid in salt/.test(c)));
  const later = E1.replace('Every river remembers its first bridge.', 'Every river remembers its first bridge fondly.');
  const g = api.pzCortes([{ id: 'new', renglones: api.pzRenglones(later) }, { id: 'old', renglones: R1 }], R2);
  ok('a-cut-is-told-once-in-its-last-form', g.flatMap(x => x.cortes).filter(c => c.includes('Every river')).length === 1 && g[0].cortes.some(c => c.includes('fondly')));
  const vs = api.pzVersiones({ docs: ['B', 'A'] }, { A: { drafts: [{ at: '2025-01-01T10:00' }, { at: '2025-03-01T10:00' }] }, B: { drafts: [{ at: '2025-02-01T10:00' }] } });
  ok('versions-newest-first-across-copies', vs.map(v => v.doc).join('') === 'ABA');
  const big = Array.from({ length: 400 }, (_, i) => ({ t: 'line number ' + i + ' of a long paper about bridge ' + (i * 7919 % 997) })), t0 = Date.now();
  ok('long-paper-aligns', cover(big, big.filter((_, i) => i % 9)) && Date.now() - t0 < 1500);
  return bad;
}
const live = run(load(SRC));
if (live.length) { console.log('✗ ' + live.join(', ')); process.exit(1); }
// ── the seams: a view the router does not know falls through to the catalogue without a word
const seams = {
  'pull-carries-the-shelf': /corpus = \{ fetchedAt:[^}]*\btaller\b[^}]*\}/, 'failed-pull-keeps-the-old-shelf': /el estante del taller no llegó[^\n]*return old;/,
  'renders-shelf': /view\.mode === 'taller'\) \{ renderTaller\(root\); return; \}/, 'renders-piece': /view\.mode === 'pieza'\) \{ renderPieza\(root\); return; \}/,
  'keys-before-the-street': /pzTecla\(e\)\) \{ e\.preventDefault\(\); return; \}\n  if \(e\.key === 'ArrowLeft'/, 'esc-from-ficha-to-piece': /view\.mode === 'note' && view\.pieza\) \{ pzAbrir/,
  'ficha-links-to-piece': /\$\{pzPlaca\(n\)\}/, 'class-links-to-pieces': /pzDeClase\(view\.course\)/,
};
const missing = Object.keys(seams).filter(k => !seams[k].test(SRC));
if (missing.length) { console.log('✗ seams: ' + missing.join(', ')); process.exit(1); }
// ── red controls
const plant = [
  ['verses-stay-lines', "if (!t) { blanco = true; continue; }", "if (!t) { blanco = true; continue; } if (out.length && !blanco) { out[out.length - 1].t += ' ' + t; continue; }"],
  ['stanza-kept', "corte: blanco && out.length > 0", "corte: false"],
  ['header-stripped', ".replace(/^---\\r?\\n[\\s\\S]*?\\r?\\n---\\r?\\n?/, '')", ""],
  ['unrelated-lines-do-not-pair', "const PZ_PAR = .45;", "const PZ_PAR = .001; const pzParecidoX = 1;"],
  ['nothing-lost-in-align', "while (j < m) rows.push({ a: null, b: j0 + j++ });", ""],
  ['a-rewritten-stretch-is-one-block', "cuenta(q) <= 2 &&", "false &&"],
  ['kept-sentences-not-cut', "if (queda(vivas) >= .34 || queda(dichas) >= .5) return;", "if (queda(dichas) >= .5) return;"],
  ['reworded-not-cut', "queda(vivas) >= .34", "queda(vivas) >= 1"],
  ['a-cut-is-told-once-in-its-last-form', "|| queda(dichas) >= .5", ""],
  ['versions-newest-first-across-copies', "b.at.localeCompare(a.at)", "0"],
];
let red = 0;
for (const [name, from, to] of plant) {
  if (SRC.split(from).length !== 2) { console.log('✗ control «' + name + '»: its line is not there exactly once'); process.exit(1); }
  let got; try { got = run(load(SRC.replace(from, () => to))); } catch (e) { got = ['threw ' + e.message]; }
  if (got.includes(name)) red++; else { console.log('✗ control «' + name + '» stayed green (got: ' + got + ')'); process.exitCode = 1; }
}
if (!process.exitCode) console.log(`✓ taller: engine and seams green, ${red}/${plant.length} controls red`);
