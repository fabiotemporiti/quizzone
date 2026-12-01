-- Quizzone: stanze, codici e voti. Nessun nome di persona. Le stanze vivono 24 ore.
CREATE TABLE IF NOT EXISTS stanze (
  id TEXT PRIMARY KEY,
  chiave TEXT NOT NULL,            -- segreto di chi conduce
  creata INTEGER NOT NULL,         -- millisecondi
  domanda INTEGER,                 -- numero progressivo della domanda in corso, NULL prima della prima
  aperta INTEGER NOT NULL DEFAULT 0,
  testo TEXT,
  risposte TEXT                    -- JSON: le tre risposte nell'ordine mostrato sul tabellone
);
CREATE TABLE IF NOT EXISTS codici (
  stanza TEXT NOT NULL,
  codice TEXT NOT NULL,
  PRIMARY KEY (stanza, codice)
);
CREATE TABLE IF NOT EXISTS voti (
  stanza TEXT NOT NULL,
  codice TEXT NOT NULL,
  domanda INTEGER NOT NULL,
  scelta INTEGER NOT NULL,         -- 0, 1 o 2
  quando INTEGER NOT NULL,
  PRIMARY KEY (stanza, codice, domanda)   -- un voto per codice per domanda
);
