// Copyright 2026 Fabio Temporiti
// SPDX-License-Identifier: EUPL-1.2
//
// Il voto dal telefono del Quizzone. Chi conduce apre una stanza dal tabellone e riceve una chiave;
// per ogni partecipante conia un codice monouso. Il telefono vota con il codice: un voto per domanda.
// Sul server non c'è nessun nome. Le stanze più vecchie di un giorno si cancellano.

const ALFABETO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';   // niente 0/O, 1/I: si leggono a voce
const DURATA = 24 * 60 * 60 * 1000;
// Limiti contro chi volesse riempire il database: una stanza vera ha poche decine di codici e domande corte.
const MAX_STANZE = 500;    // stanze vive in tutto (muoiono dopo 24 ore)
const MAX_CODICI = 200;
const MAX_TESTO = 300;
const MAX_RISPOSTA = 200;
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type, X-Chiave' };

function codice(lunghezza) {
  const byte = crypto.getRandomValues(new Uint8Array(lunghezza));
  return [...byte].map((b) => ALFABETO[b % ALFABETO.length]).join('');
}
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...CORS } });

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) {
      if (url.pathname === '/') return Response.redirect(url.origin + '/vota.html' + url.search, 302);
      return env.ASSETS.fetch(request);
    }
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    try {
      return await api(request, env, url);
    } catch (e) {
      return json({ errore: 'server' }, 500);
    }
  }
};

async function api(request, env, url) {
  const db = env.DB;
  const parti = url.pathname.split('/').filter(Boolean);   // ['api', 'stanze', ID, azione]
  if (parti[1] !== 'stanze') return json({ errore: 'non trovato' }, 404);

  if (parti.length === 2 && request.method === 'POST') {
    const ora = Date.now();
    const vecchie = ora - DURATA;
    await db.batch([
      db.prepare('DELETE FROM voti WHERE stanza IN (SELECT id FROM stanze WHERE creata < ?)').bind(vecchie),
      db.prepare('DELETE FROM codici WHERE stanza IN (SELECT id FROM stanze WHERE creata < ?)').bind(vecchie),
      db.prepare('DELETE FROM stanze WHERE creata < ?').bind(vecchie)
    ]);
    const aperte = await db.prepare('SELECT COUNT(*) AS n FROM stanze').first();
    if (aperte.n >= MAX_STANZE) return json({ errore: 'troppe stanze' }, 429);   // tetto a tutto il database, non solo alla stanza
    const id = codice(6);
    const chiave = codice(16);
    await db.prepare('INSERT INTO stanze (id, chiave, creata, aperta) VALUES (?, ?, ?, 0)').bind(id, chiave, ora).run();
    return json({ stanza: id, chiave }, 201);
  }

  const id = String(parti[2] || '').toUpperCase();
  const stanza = id && await db.prepare('SELECT * FROM stanze WHERE id = ?').bind(id).first();
  if (!stanza) return json({ errore: 'stanza sconosciuta' }, 404);
  const azione = parti[3];
  const conduce = request.headers.get('X-Chiave') === stanza.chiave;
  const body = request.method === 'POST' ? await request.json().catch(() => ({})) : {};

  // Lo stato è pubblico (lo leggono i telefoni): dice quanti hanno votato, non che cosa.
  // I voti risposta per risposta li legge solo chi conduce, da /voti con la chiave.
  if (azione === 'stato' && request.method === 'GET') {
    let votanti = 0;
    if (stanza.domanda !== null) {
      const riga = await db.prepare('SELECT COUNT(*) AS n FROM voti WHERE stanza = ? AND domanda = ?').bind(id, stanza.domanda).first();
      votanti = riga.n;
    }
    const codici = await db.prepare('SELECT COUNT(*) AS n FROM codici WHERE stanza = ?').bind(id).first();
    return json({ domanda: stanza.domanda, aperta: !!stanza.aperta, testo: stanza.testo, risposte: stanza.risposte ? JSON.parse(stanza.risposte) : null, votanti, codici: codici.n });
  }

  if (azione === 'voti' && request.method === 'POST') {
    const c = String(body.codice || '').toUpperCase();
    const noto = await db.prepare('SELECT 1 AS c FROM codici WHERE stanza = ? AND codice = ?').bind(id, c).first();
    if (!noto) return json({ errore: 'codice sconosciuto' }, 403);
    if (!stanza.aperta || body.domanda !== stanza.domanda) return json({ errore: 'domanda chiusa' }, 410);
    if (![0, 1, 2].includes(body.scelta)) return json({ errore: 'scelta non valida' }, 400);
    try {
      await db.prepare('INSERT INTO voti (stanza, codice, domanda, scelta, quando) VALUES (?, ?, ?, ?, ?)').bind(id, c, body.domanda, body.scelta, Date.now()).run();
    } catch (e) {
      return json({ errore: 'già votato' }, 409);
    }
    return json({ ok: true }, 201);
  }

  if (!conduce) return json({ errore: 'serve la chiave' }, 403);

  if (azione === 'codici' && request.method === 'POST') {
    const quanti = await db.prepare('SELECT COUNT(*) AS n FROM codici WHERE stanza = ?').bind(id).first();
    if (quanti.n >= MAX_CODICI) return json({ errore: 'troppi codici' }, 429);
    const c = codice(6);
    await db.prepare('INSERT INTO codici (stanza, codice) VALUES (?, ?)').bind(id, c).run();
    return json({ codice: c }, 201);
  }
  if (azione === 'domande' && request.method === 'POST') {
    const valida = typeof body.testo === 'string' && body.testo.length <= MAX_TESTO
      && Array.isArray(body.risposte) && body.risposte.length === 3
      && body.risposte.every((r) => typeof r === 'string' && r.length <= MAX_RISPOSTA);
    if (!valida) return json({ errore: 'domanda non valida' }, 400);
    const n = stanza.domanda === null ? 0 : stanza.domanda + 1;
    await db.prepare('UPDATE stanze SET domanda = ?, aperta = 1, testo = ?, risposte = ? WHERE id = ?').bind(n, body.testo, JSON.stringify(body.risposte.map(String)), id).run();
    return json({ domanda: n }, 201);
  }
  if (azione === 'chiudi' && request.method === 'POST') {
    await db.prepare('UPDATE stanze SET aperta = 0 WHERE id = ?').bind(id).run();
    return json({ ok: true });
  }
  if (azione === 'voti' && request.method === 'GET') {
    const n = Number(url.searchParams.get('domanda'));
    const righe = await db.prepare('SELECT codice, scelta FROM voti WHERE stanza = ? AND domanda = ?').bind(id, n).all();
    return json({ voti: righe.results });
  }
  return json({ errore: 'non trovato' }, 404);
}
