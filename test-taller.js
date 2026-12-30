// node test-taller.js — pins EL TALLER's comparison engine and its seams with the archive, on INVENTED text (this repo is
// public: no real title or line ever appears here). Runs the real block out of index.html, then puts each defect back and
// requires the matching check to go red.
const fs = require('fs'), vm = require('vm');
const SRC = fs.readFileSync(__dirname + '/index.html', 'utf8');
function load(src) {
  const a = src.indexOf('/* PZ:MOTOR'), b = src.indexOf('/* /PZ:MOTOR */');
  if (a < 0 || b < a || src.indexOf('/* PZ:MOTOR', a + 1) > 0) throw new Error('PZ:MOTOR must appear exactly once');
  const ctx = {}; vm.createContext(ctx);
  const c = src.indexOf('/* LN:MOTOR'), d = src.indexOf('/* /LN:MOTOR */');
  if (c < b || d < c || src.indexOf('/* LN:MOTOR', c + 1) > 0) throw new Error('LN:MOTOR must appear exactly once, after PZ:MOTOR');
  const e = src.indexOf('/* CM:MOTOR'), f = src.indexOf('/* /CM:MOTOR */');
  if (e < d || f < e || src.indexOf('/* CM:MOTOR', e + 1) > 0) throw new Error('CM:MOTOR must appear exactly once, after LN:MOTOR');
  vm.runInContext(src.slice(a, b) + src.slice(c, d) + src.slice(e, f) + '\nthis.api={pzLimpio,pzRenglones,pzAlinear,pzPalabraAPalabra,pzCortes,pzVersiones,lnArchivo,lnLeer,lnFundir,lnClave,lnPasajes,lnBuscar,lnDeHoy,cmArchivo,cmLeer,cmLista,cmFiltra,cmGente};', ctx);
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
  // ── EL CUADERNO
  const L = { id: '20260102T030405-abcd', at: '2026-01-02T03:04:05', como: 'mano', t: 'the lamp owes me\n  a slow apology\n\n---\nand salt' };
  const back = api.lnLeer('cuaderno/' + L.id + '.txt', api.lnArchivo(L), 's1');
  ok('a-line-comes-back-verbatim', back && back.t === L.t && back.at === L.at && back.id === L.id && !('de' in back));
  ok('origin-kept', api.lnLeer('cuaderno/x.txt', api.lnArchivo({ ...L, de: 'DOC1' }), '').de === 'DOC1');
  ok('bare-file-is-a-line', api.lnLeer('cuaderno/20260304T050607-zz.txt', 'only words\n', '').at === '2026-03-04');
  const ids = (b, l, q, ya) => api.lnFundir(b, l, q.map(o => ({ ...o, id: String(o.id) })), new Set(ya.map(String))).map(x => x.id).join(), ln = (id, t) => ({ id: String(id), at: '2026-01-0' + id, t: t || 'v' + id });
  ok('unsent-line-survives-a-pull', ids([ln(1)], [ln(2), ln(1)], [{ op: 'put', id: 2, l: ln(2) }], [2]) === '2,1');
  ok('just-sent-line-survives-a-stale-tree', ids([ln(1)], [ln(2), ln(1)], [], [2]) === '2,1');
  ok('removed-line-stays-removed', ids([ln(1), ln(2)], [ln(1)], [{ op: 'del', id: 2 }], [2]) === '1' && ids([ln(1), ln(2)], [ln(1)], [], [2]) === '1');
  ok('removed-elsewhere-goes', ids([ln(1)], [ln(3), ln(1)], [], []) === '1');
  ok('an-edit-beats-the-old-copy', api.lnFundir([ln(1, 'old')], [ln(1, 'new')], [{ op: 'put', id: '1', l: ln(1, 'new') }], new Set(['1']))[0].t === 'new');
  const vv = [{ at: '2025-02', p: 'b' }, { at: '2025-01', p: 'a' }], I = api.lnPasajes({ id: 'P' }, vv, [R2, R1]);
  ok('cut-and-kept-told-apart', I.some(e => e.cortado && /mayor never/.test(e.t) && e.at === '2025-01') && I.some(e => !e.cortado && /closing thought/.test(e.t)) && !I.some(e => e.cortado && /closing thought/.test(e.t)));
  const J = I.concat(Array.from({ length: 60 }, (_, i) => ({ t: 'the old road number ' + i, k: ' the old road number ' + i + ' ', p: 'Q', at: '2024', cortado: false })));
  ok('search-is-by-word-start', api.lnBuscar(J, 'candl', 9).length === 1 && api.lnBuscar(J, 'andles', 9).length === 0);
  ok('accents-and-case-do-not-matter', api.lnBuscar([{ t: 'x', k: ' ' + api.lnClave('Corazón de Año') + ' ', p: 'Q', at: '1', cortado: false }], 'CORAZON', 9).length === 1);
  ok('few-words-must-all-be-there', api.lnBuscar(J, 'salt orchard', 9).length === 0);
  ok('a-half-remembered-line-is-found', /mayor never crossed/.test(api.lnBuscar(J, 'the mayor who never once crossed any of them', 9)[0]?.t || ''));
  ok('common-words-find-nothing-alone', api.lnBuscar(J, 'the old lantern of a drowned lighthouse', 9).length === 0);
  const U = { 1: ['D'] }, T = [ln(1), ln(2), ln(3)], hoy = api.lnDeHoy(T, U, '2026-1-1');
  ok('todays-line-is-unused-and-steady', hoy && hoy.id !== '1' && Array.from({ length: 30 }, (_, i) => api.lnDeHoy(T, U, 'd' + i)).every(x => x.id !== '1') && api.lnDeHoy([...T].reverse(), U, '2026-1-1').id === hoy.id && api.lnDeHoy([ln(1)], U, 'z') === null);
  // ── LO QUE TE DIJERON
  const D = { id: '20260203T101112-ab12', at: '2026-02-03T10:11:12', quien: 'Bo \n de: X', de: 'D2', t: 'the arch is late\n\nhecho: 1\nde: nowhere' };
  const d1 = api.cmLeer('comentarios/' + D.id + '.txt', api.cmArchivo(D), 's'), d2 = api.cmLeer('comentarios/x.txt', api.cmArchivo({ ...D, hecho: 1 }), 's');
  ok('a-note-comes-back-verbatim', d1 && d1.t === D.t && d1.at === D.at && d1.de === 'D2' && d1.quien === 'Bo de: X' && !('como' in d1));
  ok('done-is-read-from-the-header-only', d1 && !d1.hecho && d2.hecho === 1);
  const PS = [{ id: 'P', docs: ['D1', 'D2'] }, { id: 'Q', docs: ['D3'] }], th = (id, at, o) => ({ id, at, who: 'Bo', t: 'say more about salt', open: 1, ...o });
  const M = api.cmLista(PS, { D1: [th('a', '2026-01-01', { same: 1 }), th('b', '2026-01-02', { same: 0 }), th('c', '2026-01-03', { same: 2 }), th('d', '2026-01-04', { open: 0 }), th('e', '2026-01-05', { lost: 1 }), th('f', '2020-01-06')], D9: [th('z', '2026-01-07')] },
    [{ id: 'm', at: '2026-01-08', quien: 'Cy', t: 'read it aloud', de: 'D2' }, { id: 'n', at: '2026-01-09', quien: 'Cy', t: 'x', de: 'GONE', hecho: 1 }]);
  ok('a-comment-on-any-copy-is-the-pieces', M.find(c => c.id === 'm')?.p === 'P' && M.find(c => c.id === 'a')?.p === 'P');
  ok('off-the-shelf-google-stays-out', !M.some(c => c.id === 'z'));
  ok('a-note-is-never-lost-with-its-piece', M.some(c => c.id === 'n' && c.p === null));
  ok('still-to-do', M.filter(c => c.falta).map(c => c.id).join('') === 'mcaf');
  ok('old-ones-do-not-nag', api.cmFiltra(M, { ver: 'falta', desde: '2025-06-01' }).map(c => c.id).join('') === 'mca');
  const R = api.cmLista(PS, { D3: [{ id: 'r', at: '2026-01-01', who: '', t: 'is it clear?', re: [{ who: 'Zoé', at: '2026-01-02', t: 'the lantern is not' }], open: 1 }] }, []);
  ok('replies-are-searched-and-counted', api.cmFiltra(R, { ver: 'todos', q: 'LANTERN zoe' }).length === 1 && api.cmFiltra(R, { ver: 'todos', q: 'antern' }).length === 0 && api.cmGente(R)[0]?.w === 'Zoé' && api.cmFiltra(R, { ver: 'todos', quien: 'Zoé' }).length === 1);
  ok('people-count-pieces', JSON.stringify(api.cmGente(M.filter(c => c.p)).map(g => [g.w, g.n, g.piezas])) === '[["Cy",1,1],["Bo",6,1]]');
  return bad;
}
const live = run(load(SRC));
if (live.length) { console.log('✗ ' + live.join(', ')); process.exit(1); }
// ── the seams: a view the router does not know falls through to the catalogue without a word
const seams = {
  'pull-carries-the-shelf': /corpus = \{ fetchedAt:[^}]*\btaller\b[^}]*\}/, 'failed-pull-keeps-the-old-shelf': /el estante del taller no llegó[^\n]*return old;/,
  'renders-shelf': /view\.mode === 'taller'\) \{ renderTaller\(root\); return; \}/, 'renders-piece': /view\.mode === 'pieza'\) \{ renderPieza\(root\); return; \}/,
  'keys-before-the-street': /pzTecla\(e\)\) \{ e\.preventDefault\(\); return; \}\n  if \(e\.key === 'ArrowLeft'/, 'esc-from-ficha-to-piece': /view\.mode === 'note' && view\.pieza\) \{ pzAbrir/,
  'pull-carries-the-lines': /corpus = \{ fetchedAt:[^}]*\blineas\b[^}]*\}/, 'failed-pull-keeps-the-lines': /el cuaderno no llegó completo[^\n]*return old \|\| \[\];/,
  'renders-notebook': /view\.mode === 'cuaderno'\) \{ renderCuaderno\(root\); return; \}/, 'unsent-lines-retried-on-open': /pzEnlace\(\); lnSube\(\);/,
  'renders-comments': /view\.mode === 'comentarios'\) \{ renderComentarios\(root\); return; \}/, 'pull-carries-the-comments': /corpus = \{ fetchedAt:[^}]*\bdichos, comentarios\b[^}]*\}/,
  'failed-pull-keeps-the-comments': /los comentarios de tus Docs no llegaron[^\n]*return old;/, 'each-drawer-its-own-queue': /pend: 'archivo\.lineas\.pend'[^\n]*\n\s*comentarios: \{ pend: 'archivo\.dichos\.pend'/,
  'queue-written-before-sending': /function lnPon\(o, dir = 'cuaderno'\) \{ lnPendGuarda\([^\n]*saveCorpusCache\(\); lnSube\(\); \}/,
  'a-draft-cut-short-is-fetched-whole': /for \(const p of faltan\) if \(typeof tengo\[p\] !== 'string'\)[^\n]*\n\s*try \{ tengo\[p\] = await pzCrudo\(p\);/,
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
  ['versions-newest-first-across-copies', "b.at.localeCompare(a.at) || pieza", "0 || pieza"],
  ['a-line-comes-back-verbatim', ".replace(/^\\n+|\\s+$/g, '');\n  return t ?", ".replace(/\\s+/g, ' ');\n  return t ?"],
  ['unsent-line-survives-a-pull', "else out.set(o.id, { ...(out.get(o.id) || {}), ...o.l }); }\n  for", "}\n  for", "if (!out.has(l.id) && ya.has(l.id)) out.set(l.id, l);", ""],
  ['just-sent-line-survives-a-stale-tree', "if (!out.has(l.id) && ya.has(l.id)) out.set(l.id, l);", ""],
  ['removed-line-stays-removed', "if (!locales.some(l => l.id === id)) out.delete(id);", ";"],
  ['removed-elsewhere-goes', "!out.has(l.id) && ya.has(l.id)", "!out.has(l.id)"],
  ['cut-and-kept-told-apart', "forEach(c => mete(c, g.v, true))", "forEach(c => mete(c, vs[u], true))"],
  ['few-words-must-all-be-there', "k === toks.length", "k > 0"],
  ['a-half-remembered-line-is-found', "toks.length <= 3 ? k === toks.length : k >= 3 && s / total >= .5", "k === toks.length"],
  ['common-words-find-nothing-alone', "k >= 3 && s / total >= .5", "k >= 2"],
  ['a-note-comes-back-verbatim', "quien: ${cmRaya(l.quien)}", "quien: ${l.quien}"],
  ['done-is-read-from-the-header-only', "/^hecho: 1$/m.test(m[1])", "/^hecho: 1$/m.test(raw)"],
  ['a-comment-on-any-copy-is-the-pieces', "p.docs.map(d => [d, p.id])", "[[p.id, p.id], [p.docs[0], p.id]]"],
  ['off-the-shelf-google-stays-out', "if (de.has(doc)) for (const c of cs)", "for (const c of cs)"],
  ['still-to-do', "!!c.open && !c.lost && c.same !== 0", "!!c.open && !c.lost && c.same !== 0 && c.same !== 2"],
  ['old-ones-do-not-nag', "(c.falta && c.at >= desde)", "c.falta"],
  ['replies-are-searched-and-counted', "[c.who, ...(c.re || []).map(r => r.who)]", "[c.who]"],
  ['people-count-pieces', "x.ps.add(c.p)", "x.ps.add(c.id)"],
  ['todays-line-is-unused-and-steady', "lineas.filter(l => !(usos[l.id] || []).length).sort(", "lineas.slice().sort("],
];
let red = 0;
for (const [name, ...pares] of plant) {
  let roto = SRC;
  for (let i = 0; i < pares.length; i += 2) {
    if (SRC.split(pares[i]).length !== 2) { console.log('✗ control «' + name + '»: its line is not there exactly once'); process.exit(1); }
    roto = roto.replace(pares[i], () => pares[i + 1]);
  }
  let got; try { got = run(load(roto)); } catch (e) { got = ['threw ' + e.message]; }
  if (got.includes(name)) red++; else { console.log('✗ control «' + name + '» stayed green (got: ' + got + ')'); process.exitCode = 1; }
}
if (!process.exitCode) console.log(`✓ taller: engine and seams green, ${red}/${plant.length} controls red`);
