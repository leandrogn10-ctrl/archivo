// node test-taller.js — pins EL TALLER's comparison engine and its seams with the archive, on INVENTED text (this repo is
// public: no real title or line ever appears here). Runs the real block out of index.html, then puts each defect back and
// requires the matching check to go red.
const fs = require('fs'), vm = require('vm');
const SRC = fs.readFileSync(__dirname + '/index.html', 'utf8');
function load(src) {
  const a = src.indexOf('/* PZ:MOTOR'), b = src.indexOf('/* /PZ:MOTOR */');
  if (a < 0 || b < a || src.indexOf('/* PZ:MOTOR', a + 1) > 0) throw new Error('PZ:MOTOR must appear exactly once');
  const ctx = { TextEncoder }; vm.createContext(ctx);
  const c = src.indexOf('/* LN:MOTOR'), d = src.indexOf('/* /LN:MOTOR */');
  if (c < b || d < c || src.indexOf('/* LN:MOTOR', c + 1) > 0) throw new Error('LN:MOTOR must appear exactly once, after PZ:MOTOR');
  const e = src.indexOf('/* CM:MOTOR'), f = src.indexOf('/* /CM:MOTOR */');
  if (e < d || f < e || src.indexOf('/* CM:MOTOR', e + 1) > 0) throw new Error('CM:MOTOR must appear exactly once, after LN:MOTOR');
  const g = src.indexOf('/* CP:MOTOR'), h = src.indexOf('/* /CP:MOTOR */');
  if (g < f || h < g || src.indexOf('/* CP:MOTOR', g + 1) > 0) throw new Error('CP:MOTOR must appear exactly once, after CM:MOTOR');
  const i = src.indexOf('/* OD:MOTOR'), j = src.indexOf('/* /OD:MOTOR */');
  if (i < h || j < i || src.indexOf('/* OD:MOTOR', i + 1) > 0) throw new Error('OD:MOTOR must appear exactly once, after CP:MOTOR');
  const k = src.indexOf('/* QP:MOTOR'), l = src.indexOf('/* /QP:MOTOR */');
  if (k < j || l < k || src.indexOf('/* QP:MOTOR', k + 1) > 0) throw new Error('QP:MOTOR must appear exactly once, after OD:MOTOR');
  const m = src.indexOf('/* RP:MOTOR'), n = src.indexOf('/* /RP:MOTOR */');
  if (m < l || n < m || src.indexOf('/* RP:MOTOR', m + 1) > 0) throw new Error('RP:MOTOR must appear exactly once, after QP:MOTOR');
  const o = src.indexOf('/* AH:MOTOR'), q = src.indexOf('/* /AH:MOTOR */');
  if (o < n || q < o || src.indexOf('/* AH:MOTOR', o + 1) > 0) throw new Error('AH:MOTOR must appear exactly once, after RP:MOTOR');
  vm.runInContext(src.slice(a, b) + src.slice(c, d) + src.slice(e, f) + src.slice(g, h) + src.slice(i, j) + src.slice(k, l) + src.slice(m, n) + src.slice(o, q) + '\nthis.api={pzLimpio,pzRenglones,pzAlinear,pzPalabraAPalabra,pzCortes,pzVersiones,lnArchivo,lnLeer,lnFundir,lnClave,lnPasajes,lnBuscar,lnDeHoy,cmArchivo,cmLeer,cmLista,cmFiltra,cmGente,cpArchivo,cpLeer,cpBloques,cpHoja,cpDocx,cpZip,cpVersion,cpCuenta,odIdioma,odVoz,odCorta,odJunta,odFrases,odDonde,odEntera,odSegundos,odVoces,qpTopes,qpElige,qpCuenta,qpLargo,qpPartes,qpVa,qpCuerpo,qpCosas,qpArchivo,qpLeer,qpPasa,rpRaiz,rpVale,rpCuenta,rpRepite,rpTodas,rpUnicos,rpTrozos,rpPedazo,ahFaltan,ahMezcla,ahQueEs};', ctx);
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
  // ── LAS CARPETAS
  const F = { id: '20260405T060708-cd34', at: '2026-04-05T06:07:08', nombre: 'Lantern \n tope: 99', tope: 6, forma: 'doble', salto: 0, enviada: '', t: 'six pages\n---\npieza: X - no\nand salt',
    piezas: [{ de: 'D1', v: '', titulo: 'The salt \n pieza: Z - z' }, { de: 'D3', v: 'b/D3/1.txt', titulo: '' }] };
  const f1 = api.cpLeer('carpetas/' + F.id + '.txt', api.cpArchivo(F), 's') || { piezas: [] };
  ok('a-folder-comes-back-whole', f1.id === F.id && f1.tope === 6 && f1.forma === 'doble' && f1.salto === 0 && f1.t === F.t && f1.enviada === '' && f1.piezas.length === 2 && f1.piezas[1].v === 'b/D3/1.txt' && f1.piezas[1].titulo === '');
  ok('a-title-cannot-add-a-piece', f1.nombre === 'Lantern tope: 99' && f1.piezas[0].titulo === 'The salt pieza: Z - z' && f1.piezas[0].v === '');
  ok('other-files-are-not-folders', api.cpLeer('carpetas/x.txt', api.lnArchivo(L), '') === null);
  const MD = '---\ntitle: x\n---\n# The *Third* Arch\n\nShe said *no, and  \nthe river* agreed.  \n**Salt**, snake_case_word, 5 \\* 3, 2 * 4 and \\*not this\\*\n\n* * *\n\n* oranges\n\n[a door](http://a.b/c) ![][image1]\n[image1]: <data:image/png;base64,AAA>\n';
  const Bq = api.cpBloques(MD), junta = l => l.runs.map(r => r.t).join(''), cur = l => l.runs.filter(r => r.i).map(r => r.t).join('|');
  ok('italics-kept-across-lines', cur(Bq[1]) === 'no, and' && cur(Bq[2]) === 'the river' && cur(Bq[0]) === 'Third' && Bq[0].h === 1);
  ok('only-real-marks-are-marks', junta(Bq[3]) === 'Salt, snake_case_word, 5 * 3, 2 * 4 and *not this*' && cur(Bq[3]) === '' && Bq[3].runs[0].b && !Bq[3].runs[1].b);
  ok('breaks-and-lists', Bq[4].hr === 1 && Bq[5].li === 1 && junta(Bq[5]) === 'oranges' && junta(Bq[6]) === 'a door' && Bq.length === 7);
  ok('stanza-breaks-in-the-folder', Bq.map(l => +l.corte).join('') === '0100111');
  ok('same-words-as-the-shelf', [POEMA1, POEMA2, E1, E2].every(t => api.cpBloques(t).map(junta).join('\n') === api.pzRenglones(t).map(r => r.t).join('\n')));
  const bl = t => api.cpBloques(t), Z = [{ titulo: '', kind: 'poema', bloques: bl(POEMA1) }, { titulo: 'Bridges', kind: 'cuento', bloques: bl(E2) }], H = api.cpHoja(Z, { forma: 'taller', salto: 1 });
  ok('poems-single-prose-double', H.filter(p => p.n === 0).every(p => p.esp === 1 && !p.sangra) && H.filter(p => p.n === 1).every(p => p.esp === 2) && H.filter(p => p.sangra).length === 4);
  ok('the-stanza-is-an-empty-line', H.filter(p => p.n === 0).map(p => p.runs.length).join('') === '11011' && !H.some(p => p.n === 1 && !p.runs.length));
  ok('one-page-break-per-piece', H.filter(p => p.salta).length === 1 && H.find(p => p.salta).runs[0].t === 'Bridges' && !api.cpHoja(Z, { forma: 'taller', salto: 0 }).some(p => p.salta));
  ok('formats', api.cpHoja(Z, { forma: 'doble', salto: 1 }).every(p => p.esp === 2 && !p.sangra) && api.cpHoja(Z, { forma: 'docs', salto: 1 }).every(p => p.esp === 1.15));
  const X = api.cpDocx(api.cpHoja([{ titulo: 'Salt & <iron>', kind: 'poema', bloques: bl('a *b* c\n') }, Z[1]], { forma: 'taller', salto: 1 }), 'taller'), doc = X['word/document.xml'];
  ok('word-file-says-the-same', doc.includes('Salt &amp; &lt;iron&gt;') && /<w:r><w:rPr><w:i\/><\/w:rPr><w:t xml:space="preserve">b<\/w:t>/.test(doc) && doc.split('<w:pageBreakBefore/>').length === 2 && doc.includes('w:line="240"') && doc.includes('w:line="480"') && doc.includes('w:w="12240"') && X['word/styles.xml'].includes('Times New Roman'));
  ok('word-file-says-nothing-else', !/creator|docProps|author/i.test(JSON.stringify(X)));
  const zb = Buffer.from(api.cpZip({ 'a/ñ.xml': '123456789', 'b.xml': 'salt ñ' })), leidos = {};
  for (let at = zb.readUInt32LE(zb.length - 6), i = 0; i < zb.readUInt16LE(zb.length - 12); i++) {
    const nl = zb.readUInt16LE(at + 28), nom = zb.subarray(at + 46, at + 46 + nl).toString(), lo = zb.readUInt32LE(at + 42), sz = zb.readUInt32LE(at + 24);
    leidos[nom] = [zb.readUInt32LE(at) === 0x02014b50 && zb.readUInt32LE(lo) === 0x04034b50 && zb.readUInt32LE(at + 16) === zb.readUInt32LE(lo + 14), zb.subarray(lo + 30 + nl, lo + 30 + nl + sz).toString(), zb.readUInt32LE(at + 16)]; at += 46 + nl;
  }
  ok('the-zip-opens', JSON.stringify(leidos) === JSON.stringify({ 'a/ñ.xml': [true, '123456789', 0xCBF43926], 'b.xml': [true, 'salt ñ', leidos['b.xml']?.[2]] }));
  const V = [{ p: 'n', at: '3', part: 1 }, { p: 'm', at: '2' }, { p: 'o', at: '1' }];
  ok('an-open-folder-follows-the-piece', api.cpVersion({ v: '' }, '', V).p === 'm' && api.cpVersion({ v: 'o' }, '', V).p === 'm');
  ok('a-sent-folder-stays-as-sent', api.cpVersion({ v: 'o' }, '2026-04-06', V).p === 'o' && api.cpVersion({ v: 'gone' }, '2026-04-06', V).p === 'gone');
  ok('the-count-says-how-many-over', api.cpCuenta(1, 0) === '1 página' && api.cpCuenta(6, 6) === '6 de 6 páginas' && api.cpCuenta(7, 6) === '7 de 6 páginas, te sobra 1' && api.cpCuenta(9, 6).endsWith('te sobran 3'));
  // ── ESCUCHAR
  const oye = t => api.odCorta(t).map(([a, b]) => t.slice(a, b)), T1 = 'Dr. Vell counted the U.S. bridges, e.g. nine. "Who paid?" she asked. In salt.[^2] ¿Y la sal? It cost 3.5 candles... Nobody knew.';
  ok('sentences-cut-where-they-end', JSON.stringify(oye(T1)) === JSON.stringify(['Dr. Vell counted the U.S. bridges, e.g. nine.', '"Who paid?" she asked.', 'In salt.[^2]', '¿Y la sal?', 'It cost 3.5 candles...', 'Nobody knew.']));
  const V1 = api.odFrases(P1, true, false), V2 = api.odFrases(P1, true, true), rehace = (F, R) => R.map((r, i) => F.flatMap(f => f.partes.filter(p => p.r === i).map(p => f.t.slice(p.en, p.en + p.b - p.a))).join(' ') === r.t).every(Boolean);
  ok('one-verse-one-phrase', V1.length === 4 && V1.map(f => +f.corte).join('') === '0010');
  ok('run-on-joins-the-stanza-only', V2.length === 2 && V2.every(f => f.partes.length === 2) && V2[1].corte);
  ok('every-word-is-read-and-located', rehace(V1, P1) && rehace(V2, P1) && rehace(api.odFrases(R1, false, false), R1));
  ok('the-voice-keeps-its-place', (t => api.odVoz(t).length === t.length && !/http|\^|2/.test(api.odVoz(t)) && api.odVoz(t).indexOf('salt') === t.indexOf('salt'))('Paid[^2] in https://a.b/c *salt*'));
  ok('ornaments-are-not-read', api.odFrases([{ t: '* * *', corte: false }, { t: 'salt', corte: true }], false, false).map(f => +f.muda).join('') === '10');
  const MX = api.odFrases([{ t: 'The river kept its word and the salt was on the table.', corte: false }, { t: 'Mi abuela decía que la sal no se presta.', corte: true }, { t: 'Naranjas.', corte: true }, { t: 'And it was so for all of us.', corte: true }], false, false);
  ok('each-language-gets-its-voice', MX.map(f => +f.es).join('') === '0100');
  const una = 'one word on every single line because an old export broke it'.split(' ').map((t, i) => ({ t, corte: i > 0 })), Jn = api.odJunta([{ t: 'Two words', corte: false }, ...una, { t: 'The end.', corte: true }]);
  ok('one-word-lines-become-a-paragraph', Jn.length === 3 && Jn[1].t === una.map(r => r.t).join(' ') && api.odJunta(P1).length === 4 && api.odJunta(una.slice(0, 5)).length === 5);
  const mk = (id, q) => ({ id, q }), D1 = api.odDonde(V1, [mk('a', V1[1].t), mk('b', 'a line he already rewrote')]), D2 = api.odDonde(V2, [mk('a', V1[1].t), mk('c', V2[0].t)]);
  ok('a-mark-finds-its-line', JSON.stringify([D1.get('a'), D1.get('b')]) === '[["1.0"],[]]');
  ok('a-marked-verse-stays-one-verse', JSON.stringify([D2.get('a'), D2.get('c')]) === '[["0.1"],["0.0","0.1"]]' && !api.odEntera(D2.get('a'), V2, 0) && api.odEntera(D2.get('c'), V2, 0) && !api.odEntera(undefined, V2, 0));
  const vz = (name, lang, localService, voiceURI = name) => ({ name, lang, localService, voiceURI }), VV = [vz('Google US English', 'en-US', false), vz('Albert', 'en-US', true), vz('Karen', 'en-AU', true), vz('Samantha', 'en-US', true), vz('Ava (Premium)', 'en-US', true), vz('Paulina', 'es-MX', true)], quien = (...a) => api.odVoces(VV, ...a).map(v => v.name).join();
  ok('no-voice-that-leaves-the-device', !/Google/.test(quien(false)) && quien(false, 'Google US English').startsWith('Ava'));
  ok('best-voice-first-and-his-choice-wins', quien(false) === 'Ava (Premium),Samantha,Karen' && quien(false, 'Karen').startsWith('Karen') && quien(true) === 'Paulina');
  ok('length-follows-the-speed', Math.abs(api.odSegundos(V1, 1) / api.odSegundos(V1, 2) - 1.8) < .15);
  const mo = { id: '20260405T060708-ab12', at: '2026-04-05T06:07:08', t: 'too long', quien: 'Tú, al oído', de: 'D1', q: 'and nobody comes\nto the door', oido: 1 }, mb = api.cmLeer('comentarios/' + mo.id + '.txt', api.cmArchivo(mo), 's');
  ok('a-mark-comes-back-whole', mb && mb.q === 'and nobody comes to the door' && mb.oido === 1 && mb.t === 'too long' && mb.de === 'D1' && !mb.hecho);
  const ml = api.cmLista([{ id: 'P', docs: ['D1'] }], {}, [mb, { ...mb, id: 'z', oido: 0, quien: 'Ana', q: '' }]);
  ok('a-mark-is-something-to-attend-not-a-reader', ml.every(c => c.falta) && ml.some(c => c.q === mb.q) && api.cmGente(ml).map(g => g.w).join() === 'Ana');
  // ── LO QUE TE PIDEN
  const tope = (t, s) => { const x = api.qpElige(api.qpTopes(t, s)); return x ? [x.min || 0, x.max || 0, x.u[0], x.mas || 0].join() : ''; };
  const casos = { 'Why us? (200 words or less)': '0,200,p,0', 'Why us? (MAX: 1,200 WORDS)': '0,1200,p,0', 'Limit your response to 150-200 words.': '150,200,p,0', 'Why? (~300 words)': '0,300,p,1', 'At least 750 words': '750,0,p,0',
    'Máximo 500 palabras': '0,500,p,0', 'Entre 800 y 1.000 palabras': '800,1000,p,0', 'Bio (80 characters)': '0,80,c,0', 'Your talents. (250)': '0,250,p,0', 'Introduction (0.5 pages)': '0,0.5,p,0' };
  ok('the-ways-a-limit-is-written', Object.entries(casos).every(([t, v]) => tope(t) === v) && api.qpTopes('Introduction (0.5 pages)')[0].u === 'pagina');
  ok('the-hard-limit-wins', tope('Recommended: 250 words, max 400') === '0,400,p,0');
  ok('a-number-in-his-prose-is-not-a-limit', !tope('That night I wrote 300 words about salt.') && !tope('vocabulary page (10 words) each word') && !tope('The oranges of (1998)') && tope('a 900-word essay on salt', true) === '0,900,p,0');
  ok('counted-like-google-docs', api.qpCuenta('The well-known river — e.g. Vell’s — has 3.5 bridges[^2] ...') === 8 && api.qpLargo(['ab cd', 'ef'], 'caracter') === 8);
  const parr = (n, w) => Array.from({ length: n }, (_, i) => w + i).join(' ') + '.', QD = api.pzRenglones(['Notes to self', '1. Why do you want to row with us? (40 words or less)', parr(20, 'oar'), 'What would I say if my crew asked you why the river was so slow that day?', '----', 'Second club:',
    'Tell us about a bridge you admire.', parr(30, 'arch'), '2. Describe the river that you grew up beside.', '(MAX: 30 WORDS)', 'Versión 1', parr(31, 'mud'), parr(31, 'mud') + ' again', 'What do you hope to learn from your year on the boat? (50 words)'].join('\n\n'));
  const QP = api.qpPartes(QD), cuenta = q => api.qpLargo((q.hay[q.hay.length - 1] || []).map(i => QD[i].t), 'palabra');
  ok('each-question-counts-only-its-answer', QP.length === 4 && QP.map(cuenta).join() === '37,30,32,0' && QP.map(q => q.tope?.max || 0).join() === '40,0,30,50');
  ok('a-limit-on-its-own-line-belongs-to-the-question', QP[2] && QP[2].q.length === 2);
  ok('two-tries-are-not-added-up', QP[2] && QP[2].hay.length === 2 && api.qpLargo(QP[2].hay[0].map(i => QD[i].t), 'palabra') === 31);
  const QI = api.pzRenglones('In this reflection you will write about the week (under 400 words):\n\nSummarize the main point of each reading in your own words.\n\nEngage with one idea that surprised you this week.\n\n' + parr(60, 'salt'));
  ok('instructions-are-not-the-answer', (P => P.length === 1 && P[0].q.length === 3 && P[0].r.length === 1)(api.qpPartes(QI)));
  ok('a-doc-without-limits-has-no-questions', api.qpPartes(R1).length === 0 && api.qpPartes(P1).length === 0);
  const va = (n, x) => { const y = api.qpVa(n, x); return y.v + y.d; };
  ok('over-under-and-about', [va(201, { max: 200 }), va(200, { max: 200 }), va(330, { max: 300, mas: 1 }), va(331, { max: 300, mas: 1 }), va(140, { min: 150, max: 200 }), va(9999, { max: 3, u: 'pagina' })].join() === 'pasa1,bien0,bien-30,pasa31,falta10,0');
  const PP = api.pzRenglones(['Bridges of Vell', 'A. Student', 'RIVR 101, 4 May', parr(40, 'river'), parr(30, 'salt'), 'Works Cited', 'Vell, A. The River. 1998.'].join('\n\n'));
  ok('heading-and-sources-set-apart', api.qpCuerpo(PP).length === 2 && api.qpCuerpo(P1).length > 0);
  const cg = 'About 800 words.\n- Cite two papers\n• Attach the pledge\n\nDue May 4.', con = { id: '20260405T060708-ab12', at: '2026-04-05T06:07:08', de: 'D1', t: cg, hechas: [1, 3], cual: 2 }, cb = api.qpLeer('consignas/' + con.id + '.txt', api.qpArchivo(con), 's');
  ok('an-assignment-comes-back-whole', cb && cb.t === cg && cb.de === 'D1' && String(cb.hechas) === '1,3' && cb.cual === 2 && api.qpLeer('consignas/x.txt', api.qpArchivo({ ...con, hechas: [], cual: 0 }), 's').hechas === undefined);
  ok('one-line-per-thing-asked', JSON.stringify(api.qpCosas(cg)) === '["About 800 words.","Cite two papers","Attach the pledge","Due May 4."]' && api.qpCosas(parr(20, 'Oar') + ' ' + parr(20, 'Mud')).length === 2);
  ok('ticks-follow-their-line', api.qpPasa(cg, [1, 3], 'New first line\n' + cg.replace('- Cite two papers\n', '')).join() === '3');
  // ── LO QUE REPITES
  const raices = t => new Set(t.split(' ').map(api.rpRaiz)).size;
  ok('one-word-in-its-shapes', ['lantern lanterns', 'float floats floated floating', 'carry carries carried carrying', 'stop stopping', 'dance dances dancing', 'wish wishes', 'noche noches'].every(t => raices(t) === 1));
  ok('look-alikes-stay-apart', ['star stare', 'win wine', 'car care', 'sing string', 'red read'].every(t => raices(t) === 2) && api.rpRaiz('red') === 'red' && api.rpRaiz('glass') === 'glass');
  ok('small-words-do-not-count', ['the', 'I’ll', 'don’t', 'was', 'through', 'porque', '12'].every(w => !api.rpVale(w)) && ['salt', 'noche', 'moon’s'].every(api.rpVale));
  const pz = (id, ...L) => ({ id, R: L.map(t => ({ t })) }), cta = o => ({ ...o, C: api.rpCuenta(o.R) });
  const yo = pz('yo', 'The lantern floats on salt', 'salt and a kettle and salt', 'one harbor, one kettle'), O3 = [pz('a', 'lanterns at noon'), pz('b', 'A lantern, a harbor'), pz('c', 'my lantern lantern lantern', 'harbor of tin')].map(cta);
  const rep = api.rpRepite(api.rpCuenta(yo.R), O3);
  ok('three-others-or-three-here', JSON.stringify(rep.map(x => [x.k, x.n, x.en.length])) === '[["lantern",1,3],["salt",3,0]]');
  ok('his-on-purpose-stay-quiet', api.rpRepite(api.rpCuenta(yo.R), O3, new Set(['lantern'])).map(x => x.k).join() === 'salt');
  ok('pieces-counted-not-times', JSON.stringify(api.rpTodas([cta(yo), ...O3], 3).map(x => [x.w, x.en])) === '[["lantern",4],["harbor",3]]');
  const libro = pz('libro', 'The lantern floats on salt', 'tin roofs at the lantern gate', 'a page of its own kettle', 'a page of its own kettle', 'salt'), corto = pz('corto', 'tin roofs at the lantern gate'), UN = api.rpUnicos(yo.R, [libro, corto]);
  ok('a-copy-is-not-a-return', UN.map(o => o.id + o.R.length).join() === 'corto1,libro3' && !api.rpCuenta(UN[1].R).has('lantern'));
  const linea = '  —Salt, the “moon’s” salt; ¿noche? 3 …';
  ok('no-letter-lost', api.rpTrozos(linea).map(x => x[0]).join('') === linea && api.rpTrozos(linea).filter(x => x[1] === 'salt').length === 2);
  const larga = 'river '.repeat(60) + 'the kettle sang ' + 'river '.repeat(60), pd = api.rpPedazo(larga, 'kettl');
  ok('a-long-line-keeps-its-word', /kettle/.test(pd) && pd.length < 170 && api.rpPedazo('a short kettle', 'kettl') === 'a short kettle');
  // — today's text
  const est = { docs: { uno: { name: 'Uno', drafts: [{ at: '2026-03-02T10:00:00' }, { at: '2026-03-01T10:00:00' }] }, dos: { name: 'Dos', mod: '2026-03-05T09:00:00.000Z', drafts: [{ at: '2026-03-01T10:00:00' }] }, dia: { name: 'Dia', drafts: [{ at: '2026-03-04' }] } },
    pieces: [{ id: 'uno', kind: 'poema', docs: ['uno'], last: '2026-03-02T10:00:00' }, { id: 'dos', kind: 'ensayo', docs: ['dos'], last: '2026-03-01T10:00:00' }] };
  const fa = (at, id, fuera) => api.ahFaltan([{ id, name: 'n', at }], est.docs, fuera);
  ok('a-touched-doc-shows', fa('2026-03-02T11:00:00', 'uno').length === 1 && fa('2026-03-02T11:00:00', 'uno')[0].nueva === false && fa('2026-03-02T11:00:00', 'nuevo')[0]?.nueva === true);
  ok('what-is-saved-does-not-show', fa('2026-03-02T10:00:40', 'uno').length === 0 && fa('2026-03-01T12:00:00', 'uno').length === 0);
  ok('the-night-looked-and-found-nothing-new', fa('2026-03-05T09:00:00', 'dos').length === 0 && fa('2026-03-05T10:00:00', 'dos').length === 1);
  ok('a-date-without-hour-is-the-whole-day', fa('2026-03-04T15:00:00', 'dia').length === 0);
  ok('not-a-piece-stays-out', fa('2026-03-02T11:00:00', 'uno', new Set(['uno'])).length === 0);
  const antes = JSON.stringify(est), me = api.ahMezcla(est, [{ id: 'nuevo', name: 'Nuevo', at: '2026-03-06T10:00:00', kind: 'cuento', w: 9 }]);
  ok('a-new-doc-is-a-piece', me.pieces[0]?.id === 'nuevo' && me.pieces[0].kind === 'cuento' && me.pieces[0].nueva === 1 && me.docs.nuevo?.name === 'Nuevo' && me.pieces.length === 3);
  ok('the-shelf-itself-is-not-touched', JSON.stringify(est) === antes);
  ok('once-saved-it-stops-being-new', api.ahMezcla(est, [{ id: 'uno', name: 'Uno', at: '2026-03-06T10:00:00' }]) === est);
  const ren = (n, t) => Array.from({ length: n }, () => ({ t }));
  ok('verse-or-prose', api.ahQueEs(ren(8, 'the kettle hums in blue')) === 'poema' && api.ahQueEs(ren(8, 'The city of Vell built nine bridges in ten years, and its mayor never crossed a single one of them.')) === 'ensayo');
  ok('a-scrap-is-not-a-poem', api.ahQueEs(ren(6, 'forty spoons')) === 'personal' && api.ahQueEs(ren(2, 'the kettle hums in blue and nobody comes to the door this evening')) === 'personal');
  return bad;
}
const live = run(load(SRC));
if (live.length) { console.log('✗ ' + live.join(', ')); process.exit(1); }
// ── the seams: a view the router does not know falls through to the catalogue without a word
const seams = {
  'pull-carries-the-shelf': /corpus = \{ fetchedAt:[^}]*\btaller\b[^}]*\}/, 'failed-pull-keeps-the-old-shelf': /el estante del taller no llegó[^\n]*return old;/,
  'renders-shelf': /view\.mode === 'taller'\) \{ renderTaller\(root\); return; \}/, 'renders-piece': /view\.mode === 'pieza'\) \{ renderPieza\(root\); return; \}/,
  'keys-before-the-street': /pzTecla\(e\)\) \{ e\.preventDefault\(\); return; \}\n  if \(e\.key === 'ArrowLeft'/, 'esc-from-ficha-to-piece': /view\.mode === 'note' && view\.pieza\) \{ pzAbrir/,
  'pull-carries-the-lines': /corpus = \{ fetchedAt:[^}]*\blineas\b[^}]*\}/, 'failed-pull-keeps-the-lines': /toast\(LN_CAJON\[dir\]\.falla \+ [^\n]*return old \|\| \[\];/,
  'renders-notebook': /view\.mode === 'cuaderno'\) \{ renderCuaderno\(root\); return; \}/, 'unsent-lines-retried-on-open': /pzEnlace\(\); lnSube\(\);/,
  'renders-comments': /view\.mode === 'comentarios'\) \{ renderComentarios\(root\); return; \}/, 'pull-carries-the-comments': /corpus = \{ fetchedAt:[^}]*\bdichos, comentarios\b[^}]*\}/,
  'failed-pull-keeps-the-comments': /los comentarios de tus Docs no llegaron[^\n]*return old;/, 'each-drawer-its-own-queue': /pend: 'archivo\.lineas\.pend'[^\n]*\n\s*comentarios: \{ pend: 'archivo\.dichos\.pend'/,
  'queue-written-before-sending': /function lnPon\(o, dir = 'cuaderno'\) \{ lnPendGuarda\([^\n]*saveCorpusCache\(\); lnSube\(\); \}/,
  'a-draft-cut-short-is-fetched-whole': /for \(const p of faltan\) if \(typeof tengo\[p\] !== 'string'\)[^\n]*\n\s*try \{ tengo\[p\] = await pzCrudo\(p\);/,
  'renders-folders': /view\.mode === 'carpetas'\) \{ renderCarpetas\(root\); return; \}\n\s*if \(view\.mode === 'carpeta'\) \{ renderCarpeta\(root\); return; \}/, 'pull-carries-the-folders': /corpus = \{ fetchedAt:[^}]*\bcarpetas\b[^}]*\}/,
  'folders-have-their-own-queue': /carpetas: \{ pend: 'archivo\.carpetas\.pend'/, 'a-folder-is-kept-here-before-it-is-sent': /function cpGuarda\(c\) \{[^}]*\n\s*lnPendGuarda\(/,
  'screen-and-word-share-one-sheet': /CP\.hoja = hoja; cpMide\(\);[\s\S]*cpZip\(cpDocx\(CP\.hoja, c\.forma\)\)/,
  'listening-is-a-way-to-read-a-piece': /if \(PZ\.modo === 'oido'\) \{ await odDePieza\(caja, p, vs, vivo\); return; \}/, 'its-keys-go-first': /if \(PZ\.modo === 'oido' && odTecla\(k\)\) return true;\n[^\n]*\n\s*if \(\(k === 'ArrowLeft'/,
  'it-goes-quiet-when-he-leaves': /u\.onboundary = e => \{ if \(!vivo\(\)\) return; if \(!odPieza\(\)\) \{ odPara\(\); return; \}/, 'another-tab-of-the-piece-silences-it': /if \(PZ\.modo !== 'oido' && OD\.suena\) odPara\(\);/,
  'a-voiceless-browser-does-not-race-through': /performance\.now\(\) - t0 < 150\) \{ odPara\(\);[\s\S]*t0 = performance\.now\(\); speechSynthesis\.speak\(u\)/, 'only-listed-voices-speak': /const v = odHay\(f\.es\)\[0\]; if \(!v\)/,
  'a-mark-is-kept-here-before-it-is-sent': /function odGuarda\(l, quita\) \{[^}]*\n\s*lnPendGuarda\(/,
  'what-they-ask-is-a-way-to-read-a-piece': /if \(PZ\.modo === 'pide'\) \{ await qpDePieza\(caja, p, vs, vivo\); return; \}/, 'an-assignment-travels-the-same-queue': /consignas: \{ pend: 'archivo\.consignas\.pend', en: 'consignas'/,
  'assignments-are-pulled': /lnPull\(repo, branch, tree\.tree \|\| \[\], corpus\?\.consignas, 'consignas'\)/, 'assignments-are-kept': /comentarios, carpetas, consignas \};/,
  'an-upload-never-repaints-what-he-is-typing': /function qpSube\(\) \{[^\n]*!document\.getElementById\('qp-pon'\)\) qpConsigna\(p\); \}/,
  'repeats-is-a-way-to-read-a-piece': /if \(PZ\.modo === 'repite'\) \{ await rpDePieza\(caja, p, vs, vivo\); return; \}/, 'repeats-only-in-poems-and-stories': /RP_CREA = new Set\(\['poema', 'cuento'\]\)/,
  'repeats-chip-gated': /pzHay\(p, vs\) && RP_CREA\.has\(p\.kind\) \? modo\('repite'/, 'repeats-key-gated': /k === 'r' && pzHay\(p, vs\) && RP_CREA\.has\(p\.kind\)/, 'copies-dropped-before-counting': /RP\.O = rpUnicos\(R, O\)\.map\(o => \(\{ \.\.\.o, C: rpCuenta\(o\.R\) \}\)\)/,
  'shelf-reads-the-new-ones': /const pzIdx = \(\) => ahIdx\(/, 'todays-text-never-lands-on-another-piece': /if \(!aqui\(\)\) return;[^\n]*\n\s*OD\.pegado = \{ de: p\.id, raw: d\.text/, 'the-wait-belongs-to-its-piece': /if \(p && AH\.trae === p\.id\) return '<span/,
  'only-the-name-is-remembered': /ahPon\(ahL\(\)\.map\(n => n\.id === id \? \{ \.\.\.n, name: d\.name, at: d\.at, w, kind: /, 'without-the-mac-he-pastes': /if \(falla === 'lejos' \|\| falla === 'mac'\) OD\.pega = true;/,
  'a-restarted-mac-gets-a-new-key': /r\.status === 401 && !otra\) \{ losToken = losTokenPromise = null; return ahPide\(doc, true\); \}/, 'the-shelf-asks-the-mac-sparingly': /Date\.now\(\) - AH\.at < AH_CADA/,
  'missing-pieces-are-said': /piezas no llegaron, así que no están/,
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
  ['a-folder-comes-back-whole', "salto: de('salto') === '0' ? 0 : 1", "salto: 1"],
  ['a-title-cannot-add-a-piece', "${p.v || '-'} ${cmRaya(p.titulo)}", "${p.v || '-'} ${p.titulo}"],
  ['italics-kept-across-lines', "corte = false; b = i = false; continue; }\n", "corte = false; b = i = false; continue; }\n      b = i = false;\n"],
  ['only-real-marks-are-marks', "|| (bajo && /[\\p{L}\\p{N}]/u.test(a) && /[\\p{L}\\p{N}]/u.test(z))", ""],
  ['stanza-breaks-in-the-folder', "corte = out.length > 0;", "corte = false;"],
  ['same-words-as-the-shelf', "mete(txt.slice(k));", "mete(txt.slice(k, -1));"],
  ['poems-single-prose-double', "forma === 'taller' && suelto ? 1 : 2", "2"],
  ['the-stanza-is-an-empty-line', "if (corte && !sangra) nada();", ""],
  ['one-page-break-per-piece', "if (n && salto && out[desde])", "if (salto && out[desde])"],
  ['word-file-says-the-same', "${cpX(r.t)}</w:t>", "${r.t}</w:t>"],
  ['the-zip-opens', "return (c ^ 0xFFFFFFFF) >>> 0; };", "return c >>> 0; };"],
  ['a-sent-folder-stays-as-sent', "if (enviada && item.v)", "if (false)"],
  ['an-open-folder-follows-the-piece', "if (enviada && item.v)", "if (item.v)"],
  ['the-count-says-how-many-over', "n - tope === 1 ? 'te sobra 1'", "false ? 'te sobra 1'"],
  ['sentences-cut-where-they-end', "(OD_ABR.test(antes) || /^\\d+$/.test(antes))", "false"],
  ['one-verse-one-phrase', "verso && !corrido ? [[0, t.length]] : odCorta(t)", "[[0, 9], [9, t.length]]"],
  ['run-on-joins-the-stanza-only', "verso && corrido && g && !r.corte", "verso && corrido && g"],
  ['every-word-is-read-and-located', "en: Math.max(a, p.a) - a", "en: 0"],
  ['the-voice-keeps-its-place', "m => ' '.repeat(m.length)", "''"],
  ['ornaments-are-not-read', "muda: !/[\\p{L}\\p{N}]/u.test(odVoz(s))", "muda: false"],
  ['each-language-gets-its-voice', "Math.abs(gi) > 1 ? gi : pieza", "Math.abs(gi) > 1 ? gi : 1"],
  ['one-word-lines-become-a-paragraph', "if (j - i >= 8)", "if (j - i >= 99)"],
  ['a-mark-finds-its-line', "q.every((w, k) => W[i + k][0] === w)", "q.some((w, k) => W[i + k][0] === w)"],
  ['a-marked-verse-stays-one-verse', "[w, i + '.' + k]", "[w, i + '.0']"],
  ['no-voice-that-leaves-the-device', "v.localService && new RegExp", "new RegExp"],
  ['best-voice-first-and-his-choice-wins', "(v.name === elegida ? 9 : 0)", "0"],
  ['a-mark-comes-back-whole', "${l.oido ? '\\noido: 1' : ''}", ""],
  ['a-mark-is-something-to-attend-not-a-reader', "if (!c.oido) for (const w of cmVoces(c))", "for (const w of cmVoces(c))"],
  ['the-ways-a-limit-is-written', "|| rango && u !== 'pagina' ||", "||"],
  ['the-hard-limit-wins', "if (cola && +cola[1]", "if (false && +cola[1]"],
  ['a-number-in-his-prose-is-not-a-limit', "rango && u !== 'pagina' || suelto)) continue;", "true)) continue;"],
  ['counted-like-google-docs', ".filter(w => /[\\p{L}\\p{N}]/u.test(w)).length;\nconst qpLargo", ".length;\nconst qpLargo"],
  ['each-question-counts-only-its-answer', "&& !/\\b(I|my|me|mi|mis|yo)\\b/.test(t)", ""],
  ['a-limit-on-its-own-line-belongs-to-the-question', "sola && p && !p.tope", "false && p && !p.tope"],
  ['two-tries-are-not-added-up', "? qpIntentos(R, q.r) : [q.r]", "? [q.r] : [q.r]"],
  ['instructions-are-not-the-answer', "p && !p.r.length && QP_PIDE.test(x.t)", "false"],
  ['a-doc-without-limits-has-no-questions', "return P.some(q => q.tope) ? P : [];", "return P.length ? P : [{}];"],
  ['over-under-and-about', "x.max * (x.mas ? 1.1 : 1)", "x.max"],
  ['heading-and-sources-set-apart', "fin < 0 ? R : R.slice(0, fin)", "R"],
  ['an-assignment-comes-back-whole', "`\\nhechas: ${l.hechas.join(',')}`", "''"],
  ['one-line-per-thing-asked', "qpCuenta(l) > 24 ?", "false ?"],
  ['ticks-follow-their-line', "H.has(lnClave(c)) ? i : -1", "(hechas || []).includes(i) ? i : -1"],
  ['one-word-in-its-shapes', "else if (/i$/.test(r)) r = r.slice(0, -1) + 'y';", ""],
  ['look-alikes-stay-apart', "return w.length > 5 ? w.replace(/e$/, '') : w;", "return w.replace(/e$/, '');"],
  ['small-words-do-not-count', "&& !RP_VACIAS.has(s.replace(/['’]/g, ''))", ""],
  ['three-others-or-three-here', "en.length >= 3 || o.n >= 3", "en.length >= 3 || o.n >= 2"],
  ['three-others-or-three-here', "en.length >= 3 || o.n >= 3", "en.length >= 2 || o.n >= 3"],
  ['his-on-purpose-stay-quiet', "if (deja && deja.has(k)) continue;", ""],
  ['pieces-counted-not-times', "x.en++;", "x.en += o.n;"],
  ['a-copy-is-not-a-return', "if (visto.has(k)) return false;", ""],
  ['no-letter-lost', "if (a < t.length) out.push([t.slice(a), null]);", ""],
  ['a-long-line-keeps-its-word', "if (r === k) { i = n; break; }", ""],
  ['a-touched-doc-shows', "nueva: !y, va: !y || !u ||", "nueva: !y, va: !u ||", "- seg(u.length > 10 ? u : u + 'T23:59:59') > 60", "- seg(u.length > 10 ? u : u + 'T23:59:59') > 1e9"],
  ['what-is-saved-does-not-show', "> 60 }; }).filter(d => d.va)", "> 60 }; })"],
  ['the-night-looked-and-found-nothing-new', "String(d?.mod || '').slice(0, 19)", "''"],
  ['a-date-without-hour-is-the-whole-day', "u + 'T23:59:59'", "u + 'T00:00:00'"],
  ['not-a-piece-stays-out', "L.filter(d => !(fuera && fuera.has(d.id)))", "L"],
  ['a-new-doc-is-a-piece', "kind: n.kind || 'personal'", "kind: 'personal'"],
  ['the-shelf-itself-is-not-touched', "const docs = { ...x.docs };", "const docs = x.docs;"],
  ['once-saved-it-stops-being-new', "const N = L.filter(n => !x.docs[n.id]);", "const N = L.slice();"],
  ['verse-or-prose', "n[n.length >> 1] < 60 &&", "false &&"],
  ['a-scrap-is-not-a-poem', "|| R.reduce((n, r) => n + r.t.split(/\\s+/).length, 0) < 25", ""],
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
