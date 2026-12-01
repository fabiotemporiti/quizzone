/* Copyright 2026 Fabio Temporiti
   SPDX-License-Identifier: EUPL-1.2 */
/* Funzioni condivise: archivio, registro, suoni, barra in alto e pannello di servizio.
   Copia di comune.js dei giochi da banchetto (v0.1, commit 47550e1) con queste differenze:
   prefisso 'qz.', nessun ritorno automatico per inattività, storico e risultati del Quizzone,
   QR disegnati al volo con risorse/qrcode.js. Ogni pagina dichiara il proprio nome in
   <body data-app="...">: è la chiave sotto cui registra gli eventi. */
(function (root) {
  'use strict';

  var BZ = root.BZ;
  var PREFIX = 'qz.';
  var memory = {};   // ripiego se localStorage non è disponibile: il gioco funziona, ma non ricorda

  var store = {
    get: function (key, fallback) {
      try {
        var raw = root.localStorage.getItem(PREFIX + key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch (e) {
        return key in memory ? memory[key] : fallback;
      }
    },
    set: function (key, value) {
      memory[key] = value;
      try { root.localStorage.setItem(PREFIX + key, JSON.stringify(value)); } catch (e) {}
      return value;
    },
    remove: function (key) {
      delete memory[key];
      try { root.localStorage.removeItem(PREFIX + key); } catch (e) {}
    }
  };

  function appName() { return document.body.dataset.app || 'app'; }

  /* Tema: 'scuro' (fondo blu, predefinito) o 'chiaro'. Si cambia dal pannello di servizio
     oppure aprendo una pagina con ?tema=chiaro, e resta memorizzato. */
  var asked = new URLSearchParams(root.location.search).get('tema');
  if (asked === 'chiaro' || asked === 'scuro') store.set('theme', asked);
  var theme = store.get('theme', 'scuro');
  document.documentElement.dataset.theme = theme;

  /* Ogni giocata finisce nel registro, che si esporta dal pannello di servizio. */
  function log(type, value) {
    var entries = store.get('log', []);
    entries.push({ t: new Date().toISOString(), app: appName(), type: type, value: value });
    store.set('log', entries);
  }

  /* 'Ti restano {n} gettoni' + {n: 3} -> 'Ti restano 3 gettoni' */
  function fill(template, values) {
    return template.replace(/\{(\w+)\}/g, function (match, name) { return name in values ? values[name] : match; });
  }

  /* Crea un elemento. Il testo passa sempre da textContent, mai da innerHTML. */
  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  /* Suoni sintetizzati: nessun file audio. Il contesto nasce al primo tocco. */
  var audio = null;
  function tone(frequency, start, duration, type, volume) {
    if (!store.get('sounds', true)) return;
    try {
      audio = audio || new (root.AudioContext || root.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume();
      var at = audio.currentTime + start;
      var oscillator = audio.createOscillator();
      var gain = audio.createGain();
      oscillator.type = type || 'sine';
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(volume || 0.2, at + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
      oscillator.connect(gain);
      gain.connect(audio.destination);
      oscillator.start(at);
      oscillator.stop(at + duration + 0.02);
    } catch (e) {}
  }
  var sound = {
    coin: function () { tone(1568, 0, 0.09, 'triangle'); tone(2093, 0.05, 0.35, 'triangle'); },
    tick: function () { tone(900, 0, 0.03, 'square', 0.06); },
    right: function () { tone(660, 0, 0.12); tone(990, 0.11, 0.3); },
    wrong: function () { tone(220, 0, 0.14, 'sawtooth', 0.1); tone(165, 0.13, 0.3, 'sawtooth', 0.1); },
    fanfare: function () { tone(523, 0, 0.12); tone(659, 0.12, 0.12); tone(784, 0.24, 0.12); tone(1047, 0.36, 0.45); }
  };

  /* Barra in alto: a sinistra il logo di CONFIG.logo (o, se manca, il nome in nav.brand);
     a destra l'interruttore del fondo e «Altri giochi» (non nella pagina iniziale). */
  function topbar(options) {
    var bar = el('header', 'topbar');
    var tools = el('div', 'topbar-tools');
    var logo;
    if (BZ.CONFIG.logo) {
      logo = el('img', 'logo');
      logo.src = theme === 'chiaro' ? BZ.CONFIG.logo.light : BZ.CONFIG.logo.dark;
      logo.alt = BZ.CONFIG.logo.alt;
      logo.draggable = false;
    } else {
      logo = el('span', 'logo logo-text', BZ.TEXT.nav.brand);
    }

    // sole quando il fondo è blu (porta al chiaro), luna quando è chiaro (porta al blu)
    var switchTheme = el('button', 'btn theme-switch');
    switchTheme.type = 'button';
    switchTheme.setAttribute('aria-label', theme === 'chiaro' ? BZ.TEXT.nav.themeDark : BZ.TEXT.nav.themeLight);
    switchTheme.appendChild(glyph(theme === 'chiaro'
      ? 'M40 34A17 17 0 0 1 22 12a17 17 0 1 0 18 22z'
      : 'M24 15a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM24 4v5M24 39v5M4 24h5M39 24h5M9.9 9.9l3.5 3.5M34.6 34.6l3.5 3.5M38.1 9.9l-3.5 3.5M13.4 34.6l-3.5 3.5'));
    switchTheme.addEventListener('click', function () {
      store.set('theme', theme === 'chiaro' ? 'scuro' : 'chiaro');
      var params = new URLSearchParams(root.location.search);
      params.delete('tema');   // un eventuale ?tema= nell'indirizzo vincerebbe sulla scelta appena fatta
      root.location.search = params.toString();
      if (!root.location.search) root.location.reload();
    });
    tools.appendChild(switchTheme);
    if (!options || !options.home) {
      var back = el('button', 'btn', BZ.TEXT.nav.otherGames);
      back.type = 'button';
      back.addEventListener('click', function () { root.location.href = 'index.html'; });
      tools.appendChild(back);
    }
    bar.append(logo, tools);
    document.querySelector('.app').prepend(bar);
    holdToOpen(logo);
    return bar;
  }

  /* Un piccolo disegno al tratto, nel colore del testo (sole e luna dell'interruttore del fondo). */
  function glyph(d) {
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    var path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    svg.setAttribute('viewBox', '0 0 48 48');
    svg.setAttribute('class', 'glyph');
    path.setAttribute('d', d);
    svg.appendChild(path);
    return svg;
  }

  /* Codice QR disegnato al volo (risorse/qrcode.js): un indirizzo diventa un SVG scuro su bianco,
     con due moduli di margine bianco tutt'intorno, come vuole lo standard. */
  function qr(value) {
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'qr');
    try {
      var code = root.qrcode(0, 'M');
      code.addData(value);
      code.make();
      var n = code.getModuleCount();
      var d = '';
      for (var r = 0; r < n; r += 1) for (var c = 0; c < n; c += 1) if (code.isDark(r, c)) d += 'M' + c + ' ' + r + 'h1v1h-1z';
      var dark = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      svg.setAttribute('viewBox', '-2 -2 ' + (n + 4) + ' ' + (n + 4));
      dark.setAttribute('d', d);
      svg.appendChild(dark);
    } catch (e) {}   // libreria assente o testo troppo lungo: resta un quadrato bianco
    return svg;
  }

  /* La fonte di un dato: il QR che porta alla pagina e, accanto, il suo nome. */
  function cite(source) {
    var box = el('div', 'cite');
    var words = el('p', 'source');
    words.append(source.label, document.createElement('br'), BZ.TEXT.nav.scan);
    box.append(qr(source.url), words);
    return box;
  }

  /* Un'icona di risorse/icone dentro un tondo del colore della categoria. */
  function icon(name) {
    var badge = el('span', 'badge');
    var image = el('img');
    image.src = 'risorse/icone/' + name + '.svg';
    image.alt = '';
    image.draggable = false;
    badge.appendChild(image);
    return badge;
  }

  /* Pannello di servizio: si apre con due tocchi ravvicinati sul logo (come un doppio clic),
     oppure tenendolo premuto per due secondi. */
  function holdToOpen(logo) {
    var timer = null;
    var taps = [];
    logo.addEventListener('pointerdown', function () {
      var now = Date.now();
      taps = taps.filter(function (when) { return now - when < 800; }).concat(now);
      if (taps.length >= 2) { taps = []; openService(); return; }
      clearTimeout(timer);
      timer = setTimeout(openService, 2000);
    });
    ['pointerup', 'pointerleave'].forEach(function (name) {
      logo.addEventListener(name, function () { clearTimeout(timer); });
    });
  }

  /* Lo storico: una riga per ogni cosa successa nelle partite, con data e ora. */
  function historyRows() {
    var rows = [['data', 'ora', 'evento', 'chi', 'dettaglio']];
    var testi = {};
    BZ.DOMANDE.forEach(function (d) { testi[d.id] = d.q; });
    store.get('log', []).forEach(function (entry) {
      var when = new Date(entry.t);
      var v = entry.value;
      var oggetto = v && typeof v === 'object' ? v : {};
      var detail = typeof v === 'string' ? v
        : entry.type === 'inizio' ? ['livello ' + oggetto.livello, oggetto.voto, oggetto.gruppo, oggetto.partecipanti + ' partecipanti'].join(', ')
        : oggetto.domanda ? testi[oggetto.domanda] || oggetto.domanda : '';
      rows.push([when.toLocaleDateString('it-IT'), when.toLocaleTimeString('it-IT'), entry.type, oggetto.chi || '', detail]);
    });
    return rows;
  }

  /* I risultati: la classifica della partita in corso, o dell'ultima giocata. */
  function resultRows() {
    var rows = [['posizione', 'nome', 'punti']];
    var partita = store.get('partita', null);
    if (partita) root.QZLogic.classifica(partita.partecipanti).forEach(function (r) { rows.push([r.posizione, r.nome, r.punti]); });
    return rows;
  }

  function download(name, rows) {
    var now = new Date();
    var stamp = [now.getFullYear(), now.getMonth() + 1, now.getDate(), now.getHours(), now.getMinutes()]
      .map(function (part) { return String(part).padStart(2, '0'); }).join('-');   // ora locale, non UTC
    var link = el('a');
    // il BOM iniziale fa leggere a Excel le lettere accentate
    link.href = URL.createObjectURL(new Blob(['\ufeff' + root.BZLogic.toCsv(rows)], { type: 'text/csv;charset=utf-8' }));
    link.download = 'quizzone-' + name + '-' + stamp + '.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function () { URL.revokeObjectURL(link.href); }, 1000);
  }

  function openService() {
    if (document.querySelector('.service-panel')) return;
    var text = BZ.TEXT.service;
    var panel = el('aside', 'service-panel');
    var count = store.get('log', []).filter(function (entry) { return entry.app === appName(); }).length;
    var played = el('p', '', fill(text.totals, { n: count }));
    panel.appendChild(el('h2', '', text.title));
    panel.appendChild(played);

    function button(label, handler) {
      var node = el('button', 'btn', label);
      node.type = 'button';
      node.addEventListener('click', function () { handler(node); });
      panel.appendChild(node);
      return node;
    }
    function toggle(label, key, fallback) {
      var node = button(label, function () {
        node.classList.toggle('on', store.set(key, !store.get(key, fallback)));
      });
      node.classList.toggle('on', store.get(key, fallback));
    }

    button(text.history, function () { download('storico', historyRows()); });
    button(text.results, function () { download('risultati', resultRows()); });
    button(text.reset, function (node) {
      if (node.dataset.armed) {            // secondo tocco: azzera davvero
        store.remove('partita');
        log('reset', true);
        root.location.reload();
        return;
      }
      node.dataset.armed = 'yes';
      node.textContent = text.resetConfirm;
      setTimeout(function () { delete node.dataset.armed; node.textContent = text.reset; }, 4000);
    });
    button(text.clear, function (node) {
      if (node.dataset.armed) {
        store.remove('log');
        node.textContent = text.clear;
        delete node.dataset.armed;
        played.textContent = fill(text.totals, { n: 0 });
        return;
      }
      node.dataset.armed = 'yes';
      node.textContent = text.clearConfirm;
      setTimeout(function () { delete node.dataset.armed; node.textContent = text.clear; }, 4000);
    });
    toggle(text.sounds, 'sounds', true);
    button(text.fullscreen, function () {
      if (document.fullscreenElement) document.exitFullscreen();
      else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen();
    });
    button(BZ.TEXT.nav.close, function () {
      panel.remove();
      document.dispatchEvent(new Event('service-close'));
    }).classList.add('primary');

    document.body.appendChild(panel);
    document.dispatchEvent(new Event('service-open'));
  }

  /* Uno schermo in piazza: niente menu contestuale, niente trascinamento di immagini. */
  document.addEventListener('contextmenu', function (event) { event.preventDefault(); });
  document.addEventListener('dragstart', function (event) { event.preventDefault(); });

  root.store = store;
  root.log = log;
  root.sound = sound;
  root.BZui = { fill: fill, el: el, topbar: topbar, qr: qr, cite: cite, icon: icon, serviceOpen: function () { return !!document.querySelector('.service-panel'); } };
}(window));
