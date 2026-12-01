'use strict';
/* Copyright 2026 Fabio Temporiti
   SPDX-License-Identifier: EUPL-1.2 */
/* Controlli su domande.js e sulla logica: node prova.js deve stampare «ok». */
var assert = require('assert');
var BZ = require('./domande.js');
var Q = require('./logica-quizzone.js');
var fs = require('fs');
var fixed = function () { return 0.2; };
var cfg = BZ.CONFIG;
function liv(id) { return BZ.LIVELLI.filter(function (l) { return l.id === id; })[0]; }

// --- in alto a sinistra: CONFIG.logo null (resta il nome in nav.brand) oppure {light, dark, alt} con i due file presenti
var logo = cfg.logo;
assert.ok(logo === null || (logo && logo.alt && fs.existsSync(__dirname + '/' + logo.light) && fs.existsSync(__dirname + '/' + logo.dark)), 'CONFIG.logo: null oppure {light, dark, alt} con file esistenti');
assert.strictEqual(BZ.TEXT.nav.brand, 'Quizzone', 'nav.brand: il nome mostrato in alto quando non c’è il logo');

// --- cinque livelli, nell'ordine della schermata; tempo, punti, proroga e ritorno sono propri di ciascuno
assert.deepStrictEqual(BZ.LIVELLI.map(function (l) { return l.id; }), ['tranquillo', 'facile', 'medio', 'difficile', 'incubo']);
BZ.LIVELLI.forEach(function (l) {
  assert.ok(l.nome && l.sotto, l.id + ': manca nome o sottotitolo');
  assert.ok(l.secondi > 0, l.id + ': secondi');
  assert.ok(typeof l.punti.giusta === 'number' && typeof l.punti.sbagliata === 'number' && typeof l.punti.nessuna === 'number', l.id + ': punti');
  assert.ok(typeof l.proroga === 'boolean', l.id + ': proroga sì o no');
  assert.ok(fs.existsSync(__dirname + '/risorse/icone/' + l.icona + '.svg'), l.id + ': manca l’icona ' + l.icona);
});
assert.strictEqual(liv('incubo').punti.sbagliata, -2, 'a Incubo sbagliare costa 2');
assert.strictEqual(liv('tranquillo').punti.sbagliata, 0, 'a Tranquillo sbagliare non costa');
assert.ok(liv('incubo').ritorno && !liv('difficile').ritorno, 'le domande tornano solo a Incubo');
assert.ok(liv('incubo').conferma, 'Incubo chiede conferma');
// mostri (Incubo): almeno tre, diversi, ognuno con il suo disegno; il testo della risata esiste
assert.ok(liv('incubo').mostri.length >= 3 && new Set(liv('incubo').mostri).size === liv('incubo').mostri.length, 'Incubo: almeno tre mostri diversi');
BZ.LIVELLI.forEach(function (l) { (l.mostri || []).forEach(function (m) { assert.ok(fs.existsSync(__dirname + '/risorse/mostri/' + m + '.svg'), l.id + ': manca il mostro ' + m); }); });
assert.ok(!liv('tranquillo').mostri && !liv('facile').mostri, 'i mostri ridono solo a Incubo (o dove è scritto)');
assert.ok(BZ.TEXT.gioco.risata, 'manca il testo della risata');
assert.ok(cfg.proroga > 0, 'secondi di proroga');
// la citazione mostra il nome della fonte e il QR, senza l'etichetta «Fonte:»
assert.ok(!/nav\.source\b/.test(fs.readFileSync(__dirname + '/comune.js', 'utf8')) && !('source' in BZ.TEXT.nav), 'la citazione deve mostrare solo il nome della fonte, senza «Fonte:»');

// --- partecipanti: nome ripulito, mai vuoto, mai doppio (maiuscole a parte); la lista di partenza non si tocca
var lista = Q.aggiungiPartecipante([], '  Anna   Rossi ');
assert.deepStrictEqual(lista, [{ id: 'p0', nome: 'Anna Rossi', punti: 0, ordine: 0 }]);
assert.strictEqual(Q.aggiungiPartecipante(lista, 'anna rossi'), null, 'doppione');
assert.strictEqual(Q.aggiungiPartecipante(lista, '   '), null, 'vuoto');
assert.strictEqual(Q.aggiungiPartecipante(lista, ''), null, 'vuoto');
lista = Q.aggiungiPartecipante(lista, 'Bruno');
assert.strictEqual(lista.length, 2);
assert.strictEqual(lista[1].id, 'p1');

// --- punti e classifica: Bruno +1, Anna −1; a parità vince l'ordine di inserimento; pari merito = stessa posizione
assert.strictEqual(Q.punti('giusta', liv('facile')), 1);
assert.strictEqual(Q.punti('sbagliata', liv('facile')), -1);
assert.strictEqual(Q.punti('nessuna', liv('facile')), 0);
assert.strictEqual(Q.punti('sbagliata', liv('incubo')), -2);
assert.strictEqual(Q.punti('sbagliata', liv('tranquillo')), 0);

// --- tempo per domanda: quello del livello; la proroga aggiunge CONFIG.proroga, ma non dove il livello la nega
assert.strictEqual(Q.secondi(liv('facile'), cfg, false), 60);
assert.strictEqual(Q.secondi(liv('facile'), cfg, true), 60 + cfg.proroga);
assert.strictEqual(Q.secondi(liv('tranquillo'), cfg, false), 90);
assert.strictEqual(Q.secondi(liv('incubo'), cfg, true), 30, 'a Incubo niente proroga');

// --- ritorno (Incubo): la domanda corrente rientra nel mazzo almeno due posti più avanti, al massimo in coda, una volta sola
var mazzo5 = ['a', 'b', 'c', 'd', 'e'];
assert.deepStrictEqual(Q.rimetti(mazzo5, 1, function () { return 0; }), ['a', 'b', 'c', 'b', 'd', 'e'], 'con il caso a 0 torna subito dopo la prossima');
assert.deepStrictEqual(Q.rimetti(mazzo5, 1, function () { return 0.999; }), ['a', 'b', 'c', 'd', 'e', 'b'], 'con il caso alto torna in coda');
assert.deepStrictEqual(Q.rimetti(mazzo5, 4, function () { return 0; }), ['a', 'b', 'c', 'd', 'e', 'e'], 'l’ultima domanda torna in coda');
var acaso = Q.rimetti(mazzo5, 1);
assert.strictEqual(acaso.length, 6, 'senza caso fisso: una domanda in più');
assert.strictEqual(acaso.filter(function (x) { return x === 'b'; }).length, 2, 'senza caso fisso: la domanda c’è due volte');
assert.ok(acaso.indexOf('b', 2) >= 3, 'senza caso fisso: mai subito dopo');
var tornata = Q.rimetti(mazzo5, 1, function () { return 0; });
assert.strictEqual(Q.rimetti(tornata, 3, function () { return 0; }), tornata, 'una domanda torna una volta sola');
assert.deepStrictEqual(mazzo5, ['a', 'b', 'c', 'd', 'e'], 'rimetti non modifica il mazzo di partenza');
var dopo = Q.assegna(Q.assegna(lista, 'p1', 1), 'p0', -1);
assert.deepStrictEqual(Q.classifica(dopo).map(function (r) { return r.nome + ':' + r.punti + ':' + r.posizione; }), ['Bruno:1:1', 'Anna Rossi:-1:2']);
assert.deepStrictEqual(Q.classifica(lista).map(function (r) { return r.nome + ':' + r.posizione; }), ['Anna Rossi:1', 'Bruno:1']);
assert.strictEqual(lista[0].punti, 0, 'assegna non modifica la lista di partenza');
var tre = Q.assegna(Q.aggiungiPartecipante(lista, 'Carla'), 'p2', 2);
assert.deepStrictEqual(Q.classifica(tre).map(function (r) { return r.posizione; }), [1, 2, 2]);
// --- colonne della classifica: quante servono perché n nomi stiano nelle righe che entrano nello schermo,
//     da una a quattro, mai più di quante ne entrano in larghezza (terzo argomento)
assert.deepStrictEqual([[5, 5], [8, 5], [10, 5], [18, 6], [24, 6], [30, 6], [0, 5], [3, 0]].map(function (c) { return Q.colonne(c[0], c[1]); }), [1, 2, 2, 3, 4, 4, 1, 3]);
assert.deepStrictEqual([[30, 8, 3], [30, 6, 4], [8, 5, 1], [30, 6, 0]].map(function (c) { return Q.colonne(c[0], c[1], c[2]); }), [3, 4, 1, 1]);

// --- risposte mescolate: tre, una sola giusta, ed è il testo di answers[right]
var d = BZ.DOMANDE[0];
var risposte = Q.mescolaRisposte(d, fixed);
assert.strictEqual(risposte.length, 3);
assert.strictEqual(risposte.filter(function (r) { return r.giusta; }).length, 1);
assert.strictEqual(risposte.filter(function (r) { return r.giusta; })[0].testo, d.answers[d.right]);
var giusta = risposte.findIndex(function (r) { return r.giusta; });
assert.strictEqual(Q.esitoVoto(giusta, risposte), 'giusta');
assert.strictEqual(Q.esitoVoto((giusta + 1) % 3, risposte), 'sbagliata');
assert.strictEqual(Q.esitoVoto(null, risposte), 'nessuna');
assert.strictEqual(Q.esitoVoto(7, risposte), 'nessuna');

// --- mazzo: lunghezza del livello, niente ripetizioni, nocciolo sempre dentro, almeno minImpatto sul Report, solo livelli ammessi
var nocciolo = BZ.DOMANDE.filter(function (x) { return x.nocciolo; });
BZ.LIVELLI.forEach(function (liv) {
  for (var giro = 0; giro < 20; giro += 1) {
    var mazzo = Q.componiMazzo(BZ.DOMANDE, liv, cfg);
    assert.strictEqual(mazzo.length, liv.domande, liv.id + ': ' + mazzo.length + ' domande');
    assert.strictEqual(new Set(mazzo.map(function (x) { return x.id; })).size, mazzo.length, liv.id + ': ripetizioni');
    nocciolo.forEach(function (n) { assert.ok(mazzo.indexOf(n) !== -1, liv.id + ': manca il nocciolo ' + n.id); });
    assert.ok(mazzo.filter(function (x) { return x.tema === 'impatto'; }).length >= cfg.minImpatto, liv.id + ': poche domande sul Report');
    mazzo.forEach(function (x) { assert.ok(liv.pesca.indexOf(x.livello) !== -1, liv.id + ': ' + x.id + ' è di livello ' + x.livello); });
  }
});
// il Medio pesca prima dal suo livello: con 18 domande medie e 15 posti, i posti liberi dopo nocciolo e Report sono tutti medi
var medio = Q.componiMazzo(BZ.DOMANDE, liv('medio'), cfg, fixed);
assert.ok(medio.filter(function (x) { return x.livello === 'medio'; }).length >= 15 - nocciolo.length - cfg.minImpatto, 'il Medio non privilegia le domande medie');
// Difficile e Incubo prendono tutte le domande difficili finché ci stanno
var difficili = BZ.DOMANDE.filter(function (x) { return x.livello === 'difficile'; });
['difficile', 'incubo'].forEach(function (id) {
  if (difficili.length + nocciolo.length + cfg.minImpatto <= liv(id).domande) {
    var mazzoD = Q.componiMazzo(BZ.DOMANDE, liv(id), cfg);
    difficili.forEach(function (x) { assert.ok(mazzoD.indexOf(x) !== -1, id + ' senza ' + x.id); });
  }
});
// archivio più piccolo del livello: si gioca con quel che c'è, senza errori
var poche = BZ.DOMANDE.slice(0, 5);
var corto = Q.componiMazzo(poche, liv('difficile'), cfg);
assert.ok(corto.length > 0 && corto.length <= 5, 'archivio corto');
assert.deepStrictEqual(Q.componiMazzo([], BZ.LIVELLI[0], cfg), []);

// --- il file delle domande
var ids = {};
var posizioni = [0, 0, 0];
var LIVELLI = ['facile', 'medio', 'difficile'];
var ORIGINI = ['banchetto', 'ferrara2016', 'ferrara2018', 'radio', 'nuova'];
BZ.DOMANDE.forEach(function (d) {
  assert.ok(d.id && !ids[d.id], 'id doppio o mancante: ' + d.id);
  ids[d.id] = true;
  assert.ok(d.q && d.why, d.id + ': manca la domanda o la spiegazione');
  assert.strictEqual(d.answers.length, 3, d.id + ': servono tre risposte');
  assert.ok([0, 1, 2].indexOf(d.right) !== -1, d.id + ': right fuori da 0-2');
  posizioni[d.right] += 1;
  assert.ok(LIVELLI.indexOf(d.livello) !== -1, d.id + ': livello ' + d.livello);
  assert.ok(ORIGINI.indexOf(d.origine) !== -1, d.id + ': origine ' + d.origine);
  assert.ok(d.tema, d.id + ': manca il tema');
  if (d.source) assert.ok(d.source.label && d.source.url, d.id + ': fonte senza nome o indirizzo');
  if (d.anno) assert.ok(/^\d{4}$/.test(String(d.anno)), d.id + ': anno');
  // la provenienza non deve trapelare nei testi mostrati
  var testo = [d.q, d.why].concat(d.answers).join(' ');
  assert.ok(!/Caterpillar|Cirri|Zambotti|Biggeri|banchetto/i.test(testo), d.id + ': il testo rivela la provenienza');
  assert.ok(!/\(battuta/i.test(testo), d.id + ': resta l’etichetta «battuta»');
});
assert.ok(posizioni.every(function (n) { return n > 0; }), 'la risposta giusta non usa tutte le posizioni: ' + posizioni);
assert.ok(posizioni[0] < BZ.DOMANDE.length / 2, 'la giusta è al primo posto troppo spesso: ' + posizioni);
assert.ok(BZ.DOMANDE.filter(function (d) { return d.nocciolo && d.livello === 'facile'; }).length >= 6, 'servono almeno 6 domande nocciolo nel livello facile');
assert.ok(BZ.DOMANDE.filter(function (d) { return d.livello === 'facile' && d.tema === 'impatto'; }).length >= BZ.CONFIG.minImpatto, 'poche domande sul Report nel livello facile');
BZ.LIVELLI.forEach(function (l) {
  // i mazzi restano tre (facile, medio, difficile): ogni livello pesca prima dal più duro che gli spetta, poi dai più facili
  l.pesca.forEach(function (tier, i) {
    assert.ok(LIVELLI.indexOf(tier) !== -1, l.id + ': pesca da un mazzo sconosciuto ' + tier);
    if (i) assert.ok(LIVELLI.indexOf(tier) < LIVELLI.indexOf(l.pesca[i - 1]), l.id + ': pesca dal duro al facile');
  });
  assert.ok(BZ.DOMANDE.filter(function (d) { return l.pesca.indexOf(d.livello) !== -1; }).length >= l.domande, l.id + ': archivio più piccolo del livello');
});
assert.ok(JSON.stringify(BZ).indexOf('SEGNAPOSTO') === -1, 'restano segnaposto in domande.js');
console.log('ok');
