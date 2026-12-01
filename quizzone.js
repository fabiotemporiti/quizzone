/* Copyright 2026 Fabio Temporiti
   SPDX-License-Identifier: EUPL-1.2 */
/* Il tabellone di chi conduce: schermata iniziale, domande, classifica, ritardatari.
   Lo stato della partita sta in `partita` e si salva a ogni passo (chiave 'partita' nel browser):
   se la pagina si ricarica a metà partita, si riprende da dov'era. */
(function () {
  'use strict';

  var CONFIG = BZ.CONFIG, T = BZ.TEXT, Q = QZLogic, el = BZui.el, fill = BZui.fill;
  var SERVER = new URLSearchParams(location.search).get('server') || CONFIG.server;   // ?server=http://localhost:8787 per le prove
  var app = document.querySelector('.app');
  var title = document.querySelector('.intro h1');
  var hint = document.querySelector('.intro .hint');
  var headActions = document.querySelector('.qz-head-actions');   // «Avanti» accanto al titolo nella classifica: la tabella tiene una riga in più
  var setup = document.querySelector('.qz-setup');
  var round = document.querySelector('.qz-round');
  var ranking = document.querySelector('.qz-ranking');
  var timerBar = round.querySelector('.quiz-timer');
  var answersBox = round.querySelector('.qz-answers');
  var feedback = round.querySelector('.qz-feedback');
  var roundActions = round.querySelector('.qz-actions');
  var overlay = document.querySelector('.qz-overlay');
  var byId = {};
  BZ.DOMANDE.forEach(function (d) { byId[d.id] = d; });

  var partita = null;     // null = schermata iniziale
  var stanza = null;      // { id, chiave, n, apertaPer } quando si vota dal telefono (è partita.stanza)
  var ticking = null;     // barra del tempo
  var polling = null;     // lettura dei voti dal telefono

  function button(label, handler, classes) {
    var node = el('button', 'btn' + (classes ? ' ' + classes : ''), label);
    node.type = 'button';
    node.addEventListener('click', handler);
    return node;
  }
  function save() { store.set('partita', partita); }
  function screen(name) {
    clearInterval(ticking);
    clearInterval(polling);
    setup.hidden = name !== 'setup';
    round.hidden = name !== 'round';
    ranking.hidden = name !== 'ranking';
    headActions.hidden = name !== 'ranking';
    addLate.hidden = name === 'setup';
    showCodes.hidden = name === 'setup' || !stanza;
    app.classList.toggle('compact', name === 'setup');   // titolo più piccolo: lascia posto alle scelte
    app.classList.toggle('quiz-asking', name === 'round');
    if (partita) document.documentElement.dataset.livello = partita.livello;   // il tema di Incubo sta in quizzone.css
    else delete document.documentElement.dataset.livello;
  }
  function current() { return byId[partita.mazzo[partita.corrente]]; }
  function livello() { return BZ.LIVELLI.filter(function (l) { return l.id === partita.livello; })[0]; }
  function ritornata() { return partita.mazzo.indexOf(partita.mazzo[partita.corrente]) < partita.corrente; }   // già uscita prima (Incubo)
  function progress() {
    var testo = fill(T.gioco.progresso, { n: partita.corrente + 1, total: partita.mazzo.length });
    return ritornata() ? testo + ' · ' + T.gioco.ritornata : testo;
  }
  function netTrouble() { hint.textContent = T.gioco.reteAssente; }

  BZui.topbar({ home: true });
  var addLate = button(T.gioco.aggiungiTardi, function () { askName(); }, 'qz-late');
  addLate.hidden = true;
  document.querySelector('.topbar-tools').prepend(addLate);
  /* Col telefono: rivedere i codici in partita (chi ha sbagliato la prima scansione, chi è arrivato tardi). */
  var showCodes = button(T.gioco.codici, function () {
    ensureCodes().catch(netTrouble).then(function () {
      dialog(T.gioco.codici, partita.partecipanti.map(personTile), [button(T.nav.close, closeDialog)]);
    });
  }, 'qz-codes');
  showCodes.hidden = true;
  document.querySelector('.topbar-tools').prepend(showCodes);

  /* ---------- schermata iniziale ---------- */
  var scelte = { voto: 'mano', gruppo: 'persone', livello: 'difficile' };
  var nomi = [];
  var levelsBox = setup.querySelector('.qz-levels');
  var form = setup.querySelector('.qz-add');
  var nameInput = form.querySelector('.qz-name');
  var addError = form.querySelector('.qz-add-error');
  var netLine = setup.querySelector('.qz-net');
  var go = setup.querySelector('.qz-go');
  var resume = setup.querySelector('.qz-resume');

  BZ.LIVELLI.forEach(function (l) {
    var b = el('button', 'btn qz-level qz-level-' + l.id);
    b.type = 'button';
    b.dataset.value = l.id;
    var pic = el('img', 'qz-level-icon');
    pic.src = 'risorse/icone/' + l.icona + '.svg';
    pic.alt = '';
    pic.draggable = false;
    var words = el('span', 'qz-level-words');
    words.append(el('strong', 'qz-level-name', l.nome), el('span', 'qz-level-sub', l.sotto));
    b.append(pic, words);
    levelsBox.appendChild(b);
  });
  form.querySelector('button').textContent = T.setup.aggiungi;
  go.textContent = T.setup.via;
  resume.textContent = T.setup.riprendi;

  function showSetup() {
    partita = null;
    stanza = null;
    nomi = [];
    scelte.voto = 'mano';
    netLine.textContent = '';
    screen('setup');
    title.textContent = T.setup.title;
    hint.textContent = T.setup.subtitle;
    var saved = store.get('partita', null);
    resume.hidden = !saved || saved.fase === 'fine';
    resume.onclick = function () { partita = saved; restore(); };
    paintChoices();
    paintNames();
  }
  function paintChoices() {
    Array.prototype.forEach.call(setup.querySelectorAll('.qz-choice'), function (box) {
      var key = box.dataset.key;
      box.querySelector('legend').textContent = T.setup[key];
      Array.prototype.forEach.call(box.querySelectorAll('button'), function (b) {
        if (key !== 'livello') b.textContent = T.setup[b.dataset.value];
        b.classList.toggle('on', scelte[key] === b.dataset.value);
        b.onclick = function () {
          if (key === 'voto') chooseVoto(b.dataset.value);
          else { scelte[key] = b.dataset.value; paintChoices(); paintNames(); }
        };
      });
    });
    nameInput.placeholder = scelte.gruppo === 'squadre' ? T.setup.nomeSquadra : T.setup.nome;
  }
  /* Dal telefono: si apre una stanza sul server; se la rete manca si resta all'alzata di mano. */
  function chooseVoto(value) {
    scelte.voto = value;
    paintChoices();
    if (value !== 'telefono') { stanza = null; netLine.textContent = ''; paintNames(); return; }
    if (stanza) { paintNames(); return; }
    netLine.textContent = T.setup.collego;
    paintNames();   // «Si comincia» resta spento finché la stanza non c'è
    QZRete.creaStanza(SERVER).then(function (r) {
      stanza = { id: r.stanza, chiave: r.chiave, n: null, apertaPer: null };
      netLine.textContent = fill(T.setup.stanza, { id: stanza.id });
      nomi.forEach(function (p) { delete p.codice; });   // stanza nuova, codici nuovi: quelli vecchi non valgono più
      return ensureCodes().then(paintNames);
    }).catch(function () {
      scelte.voto = 'mano';
      stanza = null;
      netLine.textContent = T.setup.senzaRete;
      paintChoices();
      paintNames();
    });
  }
  /* Ogni partecipante senza codice ne riceve uno dal server, uno alla volta e in una sola fila:
     un nome aggiunto mentre un codice è in arrivo aspetta il suo turno. Due richieste in parallelo
     cambiavano il codice a chi l'aveva già inquadrato, e i suoi voti non venivano contati. */
  var fila = Promise.resolve();
  function ensureCodes() {
    fila = fila.catch(function () {}).then(coniaMancanti);
    return fila;
  }
  function coniaMancanti() {
    var list = partita ? partita.partecipanti : nomi;
    var senza = list.filter(function (p) { return !p.codice; });
    if (!stanza || !senza.length) return Promise.resolve();
    var per = stanza;
    return QZRete.coniaCodice(SERVER, per).then(function (r) {
      if (per !== stanza) return;   // nel frattempo la stanza è cambiata: il codice è di quella vecchia
      senza[0].codice = r.codice;
      if (partita) save(); else paintNames();
      return coniaMancanti();
    });
  }
  function personTile(p) {
    var li = el('li', 'qz-person');
    li.appendChild(el('span', 'qz-person-name', p.nome));
    if (stanza && p.codice) {
      li.classList.add('with-code');
      li.append(BZui.qr(QZRete.indirizzoVoto(SERVER, stanza, p.codice)), el('span', 'qz-code', p.codice));
    }
    return li;
  }
  function paintNames() {
    var list = setup.querySelector('.qz-list');
    list.textContent = '';
    nomi.forEach(function (p) { list.appendChild(personTile(p)); });
    go.disabled = nomi.length < 2 || (scelte.voto === 'telefono' && !stanza);
    var max = CONFIG.consiglio[scelte.gruppo];
    hint.textContent = nomi.length > max ? fill(T.setup.consiglio, { n: max }) : T.setup.subtitle;
  }
  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var next = Q.aggiungiPartecipante(nomi, nameInput.value);
    if (!next) { addError.textContent = nameInput.value.trim() ? T.setup.doppio : ''; sound.wrong(); return; }
    nomi = next;
    addError.textContent = '';
    nameInput.value = '';
    nameInput.focus();
    sound.coin();
    paintNames();
    ensureCodes().catch(netTrouble);
  });
  go.addEventListener('click', function () {
    if (nomi.length < 2) return;
    var liv = BZ.LIVELLI.filter(function (l) { return l.id === scelte.livello; })[0];
    if (!liv.conferma) { start(liv); return; }
    dialog(liv.conferma, [el('p', 'qz-rules', liv.regole || '')],
      [button(T.setup.si, function () { closeDialog(); start(liv); }, 'primary'), button(T.setup.no, closeDialog)]);
  });
  function start(liv) {
    partita = {
      voto: scelte.voto, gruppo: scelte.gruppo, livello: liv.id, partecipanti: nomi,
      mazzo: Q.componiMazzo(BZ.DOMANDE, liv, CONFIG).map(function (d) { return d.id; }),
      corrente: 0, fase: 'domanda', risposte: null, rispostoDa: [], sbagliate: [], stanza: stanza,
      iniziata: new Date().toISOString()
    };
    log('inizio', { livello: liv.id, voto: partita.voto, gruppo: partita.gruppo, partecipanti: nomi.length });
    ask();
  }

  /* ---------- domanda ---------- */
  function ask() {
    var d = current();
    if (!partita.risposte) {
      partita.risposte = Q.mescolaRisposte(d); partita.rispostoDa = []; partita.sbagliate = []; partita.fase = 'domanda';
      partita.prorogata = false;   // la proroga vale una volta per domanda
      partita.azzeccata = false;   // qualcuno ha dato la risposta giusta (a Incubo decide se la domanda torna)
      partita.tornera = false;
    }
    save();
    screen('round');
    title.textContent = d.q;
    hint.textContent = progress();
    feedback.hidden = true;
    answersBox.textContent = '';
    partita.risposte.forEach(function (r, i) {
      var b = el('button', 'quiz-answer', r.testo);
      b.type = 'button';
      if (partita.voto === 'mano') b.addEventListener('click', function () { whoAnswered(i); });
      else b.disabled = true;
      if (partita.sbagliate.indexOf(i) !== -1) { b.classList.add('wrong'); b.disabled = true; }
      answersBox.appendChild(b);
    });
    roundActions.textContent = '';
    if (partita.fase === 'svelata') { paintReveal(); return; }
    if (partita.voto === 'mano') {
      roundActions.append(button(partita.sbagliate.length ? T.gioco.svela : T.gioco.nessuno, reveal, 'qz-reveal'));
    } else {
      roundActions.append(button(T.gioco.chiudi, closePhone, 'primary'), button(T.gioco.passaMano, switchToHand));
      poll();   // apre la domanda sul server (riprovando finché la rete risponde) e poi conta i voti
    }
    if (partita.gruppo === 'squadre' && livello().proroga) {   // a squadre chi conduce può allungare il tempo, una volta
      var extra = button(fill(T.gioco.proroga, { n: CONFIG.proroga }), proroga, 'qz-extra');
      extra.disabled = partita.prorogata;
      roundActions.append(extra);
    }
    startTimer();
  }
  var partenza = 0;   // quando è partita la barra del tempo
  function startTimer() {
    timerBar.style.transform = 'scaleX(1)';
    timerBar.style.setProperty('--fuse', 1);
    partenza = Date.now();
    tickTimer();
  }
  function tickTimer() {
    clearInterval(ticking);
    ticking = setInterval(function () {
      var left = 1 - (Date.now() - partenza) / (Q.secondi(livello(), CONFIG, partita.prorogata) * 1000);
      timerBar.style.transform = 'scaleX(' + Math.max(0, left) + ')';
      timerBar.style.setProperty('--fuse', Math.max(0, left));   // Incubo: la miccia
      if (left <= 0) {
        clearInterval(ticking);
        ticking = null;   // scaduto
        sound.wrong();
        if (partita.voto === 'telefono') closePhone(); else hint.textContent = T.gioco.tempo;   // a mano decide chi conduce
      }
    }, 100);
  }
  /* +30 secondi: la barra risale della quota aggiunta; se il tempo era già scaduto (a mano) riparte con la sola proroga. */
  function proroga() {
    if (partita.fase !== 'domanda' || partita.prorogata) return;
    partita.prorogata = true;
    save();
    log('proroga', { domanda: current().id });
    roundActions.querySelector('.qz-extra').disabled = true;
    if (!ticking) { partenza = Date.now() - livello().secondi * 1000; hint.textContent = progress(); tickTimer(); }
  }

  /* Alzata di mano: cliccata la risposta detta, si chiede chi l'ha data. */
  function whoAnswered(index) {
    if (partita.fase !== 'domanda') return;
    var liberi = partita.partecipanti.filter(function (p) { return partita.rispostoDa.indexOf(p.id) === -1; });
    dialog(partita.gruppo === 'squadre' ? T.gioco.chiSquadra : T.gioco.chi,
      liberi.map(function (p) { return button(p.nome, function () { closeDialog(); scoreHand(p, index); }, 'big'); }),
      [button(T.nav.close, closeDialog)]);
  }
  function scoreHand(p, index) {
    var esito = partita.risposte[index].giusta ? 'giusta' : 'sbagliata';
    partita.partecipanti = Q.assegna(partita.partecipanti, p.id, Q.punti(esito, livello()));
    partita.rispostoDa.push(p.id);
    log(esito, { domanda: current().id, chi: p.nome });
    if (esito === 'giusta') { partita.azzeccata = true; sound.right(); reveal(); return; }
    sound.wrong();
    mostro();
    partita.sbagliate.push(index);
    var b = answersBox.children[index];
    b.classList.add('wrong');
    b.disabled = true;
    roundActions.querySelector('.qz-reveal').textContent = T.gioco.svela;
    save();
    var mani = partita.partecipanti.length > partita.rispostoDa.length;
    var risposteLibere = partita.sbagliate.length < partita.risposte.length - 1;
    if (!mani || !risposteLibere) reveal();   // nessuno può più rispondere, o resta solo la giusta
  }
  /* Incubo: a ogni risposta sbagliata ride un mostro, ogni volta diverso dal precedente. */
  var mostroBox = document.querySelector('.qz-mostro');
  var ultimoMostro = null;
  var mostroTimer = null;
  function mostro() {
    var nomi = (livello().mostri || []).filter(function (n) { return n !== ultimoMostro; });
    if (!nomi.length) return;
    var nome = nomi[Math.floor(Math.random() * nomi.length)];
    ultimoMostro = nome;
    clearTimeout(mostroTimer);
    mostroBox.hidden = true;   // riparte l'animazione anche se il mostro precedente è ancora a schermo
    mostroBox.querySelector('img').src = 'risorse/mostri/' + nome + '.svg';
    mostroBox.querySelector('.qz-risata').textContent = T.gioco.risata;
    void mostroBox.offsetWidth;
    mostroBox.hidden = false;
    mostroTimer = setTimeout(function () { mostroBox.hidden = true; }, 1700);
  }
  function reveal() {
    clearInterval(ticking);
    clearInterval(polling);
    partita.fase = 'svelata';
    if (livello().ritorno && !partita.azzeccata) {   // Incubo: la domanda che nessuno ha azzeccato rientra nel mazzo
      var mazzo = Q.rimetti(partita.mazzo, partita.corrente);
      if (mazzo !== partita.mazzo) { partita.mazzo = mazzo; partita.tornera = true; log('ritorno', { domanda: current().id }); }
    }
    save();
    paintReveal();
  }
  function paintReveal() {
    var d = current();
    var slot = feedback.querySelector('.cite-slot');
    if (partita.tornera) hint.textContent = progress() + ' · ' + T.gioco.tornera;
    Array.prototype.forEach.call(answersBox.children, function (b, i) {
      b.disabled = true;
      if (partita.risposte[i].giusta) b.classList.add('right');
    });
    feedback.querySelector('.qz-result').textContent = T.gioco.svelata;
    feedback.querySelector('.quiz-why').textContent = d.why;
    slot.textContent = '';
    if (d.source) slot.appendChild(BZui.cite(d.source));
    feedback.hidden = false;
    roundActions.textContent = '';
    roundActions.append(button(T.gioco.classifica, showRanking, 'primary big'));
  }

  /* ---------- voto dal telefono ---------- */
  function poll() {
    clearInterval(polling);
    function tick() {
      if (partita.fase !== 'domanda') return;
      if (stanza.apertaPer !== partita.corrente) {   // non ancora aperta sul server (o apertura fallita): si riprova a ogni giro
        QZRete.apri(SERVER, stanza, current().q, partita.risposte.map(function (r) { return r.testo; }))
          .then(function (r) { stanza.n = r.domanda; stanza.apertaPer = partita.corrente; save(); hint.textContent = progress(); })
          .catch(netTrouble);
        return;
      }
      QZRete.stato(SERVER, stanza).then(function (s) {
        if (partita.fase !== 'domanda') return;
        hint.textContent = progress() + ' · ' + fill(T.gioco.votati, { n: s.votanti, total: partita.partecipanti.length });
        if (s.votanti >= partita.partecipanti.length) closePhone();   // hanno votato tutti
      }).catch(netTrouble);
    }
    tick();
    polling = setInterval(tick, 1500);
  }
  function closePhone() {
    if (partita.fase !== 'domanda') return;
    clearInterval(ticking);
    clearInterval(polling);
    if (stanza.apertaPer !== partita.corrente) {   // mai aperta sul server: nessuno ha potuto votare, tutti a 0
      partita.partecipanti.forEach(function (p) { log('nessuna', { domanda: current().id, chi: p.nome }); });
      reveal();
      return;
    }
    partita.fase = 'chiusura';
    save();
    QZRete.chiudi(SERVER, stanza)
      .then(function () { return QZRete.voti(SERVER, stanza, stanza.n); })
      .then(function (r) {
        var scelta = {};
        r.voti.forEach(function (v) { scelta[v.codice] = v.scelta; });
        var conteggi = [0, 0, 0];
        var sbagliato = false;
        partita.partecipanti.forEach(function (p) {
          var votato = !!p.codice && p.codice in scelta;
          var esito = Q.esitoVoto(votato ? scelta[p.codice] : null, partita.risposte);
          if (votato) conteggi[scelta[p.codice]] += 1;
          if (esito === 'giusta') partita.azzeccata = true;
          if (esito === 'sbagliata') sbagliato = true;
          partita.partecipanti = Q.assegna(partita.partecipanti, p.id, Q.punti(esito, livello()));
          log(esito, { domanda: current().id, chi: p.nome });
        });
        Array.prototype.forEach.call(answersBox.children, function (b, i) { b.appendChild(el('span', 'qz-count', String(conteggi[i]))); });
        if (sbagliato) mostro();
        reveal();
      })
      .catch(function () { partita.fase = 'domanda'; save(); netTrouble(); });
  }
  function switchToHand() {
    clearInterval(polling);
    var vecchia = stanza;
    partita.voto = 'mano';
    partita.stanza = null;   // da qui in poi niente codici, niente server: anche i ritardatari entrano a mano
    stanza = null;
    save();
    if (vecchia) chiudiAppena(vecchia, 20);
    ask();
  }
  /* Chiude la domanda sul server appena la rete risponde: un tentativo ogni 3 secondi, al massimo `tentativi`. */
  function chiudiAppena(s, tentativi) {
    QZRete.chiudi(SERVER, s).catch(function () {
      if (tentativi > 1) setTimeout(function () { chiudiAppena(s, tentativi - 1); }, 3000);
    });
  }

  /* ---------- classifica ---------- */
  function showRanking() {
    var last = partita.corrente + 1 >= partita.mazzo.length;
    partita.fase = last ? 'fine' : 'classifica';
    save();
    screen('ranking');
    title.textContent = last ? T.gioco.fine : T.gioco.classifica;
    hint.textContent = last ? '' : progress();
    var table = ranking.querySelector('.qz-table');
    table.textContent = '';
    var n = partita.partecipanti.length;
    table.style.setProperty('--cols', 1);   // prima tutto in una colonna, per misurare quante righe entrano nello schermo
    table.style.setProperty('--rows', n);
    table.classList.remove('tight');
    Q.classifica(partita.partecipanti).forEach(function (row) {
      var li = el('li', 'qz-row' + (row.posizione === 1 ? ' first' : ''));
      li.append(el('span', 'qz-pos', row.posizione + '.'), el('span', 'qz-who', row.nome), el('span', 'qz-points', String(row.punti)));
      table.appendChild(li);
    });
    var cols = 1;
    if (n > 1) {   // quante righe entrano in altezza e quante colonne in larghezza (una colonna larga 9 volte il carattere tiene un nome di 14 lettere)
      var alto = table.children[1].getBoundingClientRect().top - table.children[0].getBoundingClientRect().top;
      var largo = parseFloat(getComputedStyle(table.children[0]).fontSize) * 9;
      cols = Q.colonne(n, Math.floor(table.clientHeight / alto), Math.floor(table.clientWidth / largo));
    }
    table.style.setProperty('--cols', cols);
    table.style.setProperty('--rows', Math.ceil(n / cols));
    table.classList.toggle('tight', cols >= 3);   // da tre colonne in su righe più basse: ne entrano ancora di più
    var actions = headActions;
    actions.textContent = '';
    if (last) {
      log('fine', Q.classifica(partita.partecipanti).map(function (r) { return r.nome + ' ' + r.punti; }).join(', '));
      sound.fanfare();
      actions.append(button(T.gioco.nuovaPartita, showSetup, 'primary big'));
    } else {
      actions.append(button(T.gioco.avanti, function () { partita.corrente += 1; partita.risposte = null; ask(); }, 'primary big'));
    }
  }

  /* ---------- ritardatari ---------- */
  function askName() {
    var input = el('input', 'qz-name');
    input.type = 'text';
    input.maxLength = 30;
    input.placeholder = partita.gruppo === 'squadre' ? T.setup.nomeSquadra : T.setup.nome;
    var error = el('span', 'qz-add-error');
    function add() {
      var next = Q.aggiungiPartecipante(partita.partecipanti, input.value);
      if (!next) { error.textContent = input.value.trim() ? T.setup.doppio : ''; sound.wrong(); return; }
      partita.partecipanti = next;
      save();
      sound.coin();
      var nuovo = next[next.length - 1];
      if (!stanza) { closeDialog(); if (!ranking.hidden) showRanking(); return; }
      ensureCodes().then(function () {
        dialog(nuovo.nome, [personTile(nuovo)], [button(T.nav.close, function () { closeDialog(); if (!ranking.hidden) showRanking(); })]);
      }).catch(function () { closeDialog(); netTrouble(); });
    }
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); add(); } });
    dialog(T.gioco.aggiungiTardi, [input, error], [button(T.setup.aggiungi, add, 'primary'), button(T.nav.close, closeDialog)]);
    input.focus();
  }

  /* ---------- finestra sopra il tabellone ---------- */
  function dialog(heading, body, actions) {
    var box = overlay.querySelector('.qz-dialog-body');
    var acts = overlay.querySelector('.qz-dialog-actions');
    overlay.querySelector('h2').textContent = heading;
    box.replaceChildren.apply(box, body);
    acts.replaceChildren.apply(acts, actions);
    overlay.hidden = false;
  }
  function closeDialog() { overlay.hidden = true; }

  /* ---------- ripresa dopo un ricaricamento ---------- */
  function restore() {
    stanza = partita.stanza;
    if (partita.voto === 'telefono' && !stanza) partita.voto = 'mano';   // partita salvata senza stanza: si va a mano
    if (partita.fase === 'chiusura') partita.fase = 'domanda';
    if (partita.fase === 'classifica' || partita.fase === 'fine') showRanking(); else ask();
  }

  showSetup();
}());
