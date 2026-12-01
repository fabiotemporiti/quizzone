/* Copyright 2026 Fabio Temporiti
   SPDX-License-Identifier: EUPL-1.2 */
/* Il tabellone parla con il Worker del voto dal telefono (worker/worker.js). Ogni funzione torna
   una Promise del JSON di risposta; un errore di rete o una risposta non 2xx la fanno fallire. */
(function (root) {
  'use strict';
  function call(base, path, options) {
    var o = options || {};
    var headers = { 'Content-Type': 'application/json' };
    if (o.chiave) headers['X-Chiave'] = o.chiave;
    return fetch(base + path, { method: o.method || 'GET', headers: headers, body: o.body ? JSON.stringify(o.body) : undefined, cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
  }
  root.QZRete = {
    creaStanza: function (base) { return call(base, '/api/stanze', { method: 'POST' }); },
    coniaCodice: function (base, s) { return call(base, '/api/stanze/' + s.id + '/codici', { method: 'POST', chiave: s.chiave }); },
    apri: function (base, s, testo, risposte) { return call(base, '/api/stanze/' + s.id + '/domande', { method: 'POST', chiave: s.chiave, body: { testo: testo, risposte: risposte } }); },
    chiudi: function (base, s) { return call(base, '/api/stanze/' + s.id + '/chiudi', { method: 'POST', chiave: s.chiave }); },
    stato: function (base, s) { return call(base, '/api/stanze/' + s.id + '/stato'); },
    voti: function (base, s, n) { return call(base, '/api/stanze/' + s.id + '/voti?domanda=' + n, { chiave: s.chiave }); },
    indirizzoVoto: function (base, s, codice) { return base + '/vota.html?s=' + s.id + '&c=' + codice; }
  };
}(window));
