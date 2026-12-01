'use strict';
/* Copyright 2026 Fabio Temporiti
   SPDX-License-Identifier: EUPL-1.2 */

function shuffle(items, random) {
  var result = items.slice();
  var rng = random || Math.random;
  for (var i = result.length - 1; i > 0; i -= 1) {
    var j = Math.floor(rng() * (i + 1));
    var temp = result[i]; result[i] = result[j]; result[j] = temp;
  }
  return result;
}

function pickQuestions(questions, count, random) { return shuffle(questions, random).slice(0, Math.min(count, questions.length)); }
function wedgeIndex(angle, count) {
  var normalized = ((angle % 360) + 360) % 360;
  return Math.floor(((360 - normalized + 360 / count / 2) % 360) / (360 / count)) % count;
}
/* Quante colonne di gettoni servono perché `count` gettoni stiano in un barattolo largo `width` e alto `height`.
   I gettoni sono quadrati di lato width/colonne: si parte da `min` colonne e si rimpicciolisce solo se serve. */
function jarColumns(count, width, height, min) {
  for (var columns = min || 3; columns < 16; columns += 1) {
    var rows = Math.floor(height / (width / columns));
    if (rows * columns >= count) return columns;
  }
  return 16;
}
/* Archi di un grafico ad anello: per ogni valore, lunghezza e punto di partenza lungo una circonferenza
   lunga `circumference`. `whole` è il totale a cui rapportare i valori (se manca, la loro somma). */
function donutSegments(values, circumference, whole) {
  var total = whole || values.reduce(function (sum, value) { return sum + value; }, 0);
  var offset = 0;
  return values.map(function (value) {
    var segment = { length: total ? value / total * circumference : 0, offset: offset };
    offset += segment.length;
    return segment;
  });
}
/* Righe (array di array) -> testo CSV con il punto e virgola, come si aspettano Excel e LibreOffice in italiano.
   I campi con punto e virgola, virgolette o a capo vanno tra virgolette. Un testo che comincia con = + - @
   verrebbe letto dal foglio di calcolo come formula: sono parole scritte da chi passa, quindi lo si disinnesca
   con un apostrofo davanti. */
function toCsv(rows) {
  return rows.map(function (row) {
    return row.map(function (cell) {
      var text = cell === null || cell === undefined ? '' : String(cell);
      if (typeof cell === 'string' && /^[=+\-@\t\r]/.test(text)) text = "'" + text;
      return /[;"\n\r]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
    }).join(';');
  }).join('\r\n') + '\r\n';
}
function sortNotes(notes) {
  return notes.slice().sort(function (a, b) { return (b.votes || 0) - (a.votes || 0) || (b.createdAt || 0) - (a.createdAt || 0); });
}
function sumCounts(counts) { return Object.keys(counts || {}).reduce(function (sum, key) { return sum + (Number(counts[key]) || 0); }, 0); }
/* Posizione stabile del gettone n-esimo: l'indice parte da zero e riempie le righe dal basso. */

var api = { shuffle: shuffle, pickQuestions: pickQuestions, wedgeIndex: wedgeIndex, jarColumns: jarColumns, donutSegments: donutSegments, toCsv: toCsv, sortNotes: sortNotes, sumCounts: sumCounts };
if (typeof module !== 'undefined') module.exports = api;
if (typeof window !== 'undefined') window.BZLogic = api;
