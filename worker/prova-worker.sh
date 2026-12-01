#!/usr/bin/env bash
# Prova l'API con curl: stanza, codice, voto, secondo voto rifiutato, voto a domanda chiusa rifiutato.
# In locale, prima (in worker/):
#   mkdir -p public && cp ../vota.html public/
#   npx --yes wrangler@4 d1 execute quizzone --local --file=schema.sql
#   npx --yes wrangler@4 dev --port 8787        (in un altro terminale)
# Poi: bash prova-worker.sh [http://localhost:8787]
set -eu
URL=${1:-http://localhost:8787}
ok() { echo "ok   $1"; }
no() { echo "ERRORE  $1"; exit 1; }
stato() { curl -s -o /dev/null -w '%{http_code}' "$@"; }
campo() { python3 -c 'import sys, json; print(json.load(sys.stdin)["'"$1"'"])'; }
J='Content-Type: application/json'

creata=$(curl -s -X POST "$URL/api/stanze")
stanza=$(echo "$creata" | campo stanza)
chiave=$(echo "$creata" | campo chiave)
[ ${#stanza} -eq 6 ] && ok "stanza $stanza" || no "stanza"

codice=$(curl -s -X POST -H "X-Chiave: $chiave" "$URL/api/stanze/$stanza/codici" | campo codice)
[ ${#codice} -eq 6 ] && ok "codice $codice" || no "codice"
[ "$(stato -X POST "$URL/api/stanze/$stanza/codici")" = 403 ] && ok "senza chiave niente codici" || no "chiave"

voto="{\"codice\":\"$codice\",\"domanda\":0,\"scelta\":1}"
[ "$(stato -X POST -H "$J" -d "$voto" "$URL/api/stanze/$stanza/voti")" = 410 ] && ok "voto prima dell'apertura rifiutato" || no "voto prima"
lungo=$(python3 -c 'print("x" * 301)')
[ "$(stato -X POST -H "X-Chiave: $chiave" -H "$J" -d "{\"testo\":\"$lungo\",\"risposte\":[\"a\",\"b\",\"c\"]}" "$URL/api/stanze/$stanza/domande")" = 400 ] && ok "domanda troppo lunga rifiutata" || no "lunghezza"
[ "$(stato -X POST -H "X-Chiave: $chiave" -H "$J" -d '{"testo":"Prova?","risposte":["a","b","c"]}' "$URL/api/stanze/$stanza/domande")" = 201 ] && ok "domanda aperta" || no "apri"
curl -s "$URL/api/stanze/$stanza/stato" | grep -q '"aperta":true' && ok "stato: aperta" || no "stato aperta"
[ "$(stato -X POST -H "$J" -d "$voto" "$URL/api/stanze/$stanza/voti")" = 201 ] && ok "voto accettato" || no "voto"
[ "$(stato -X POST -H "$J" -d "{\"codice\":\"$codice\",\"domanda\":0,\"scelta\":2}" "$URL/api/stanze/$stanza/voti")" = 409 ] && ok "secondo voto rifiutato" || no "secondo voto"
[ "$(stato -X POST -H "$J" -d '{"codice":"ZZZZZZ","domanda":0,"scelta":2}' "$URL/api/stanze/$stanza/voti")" = 403 ] && ok "codice sconosciuto rifiutato" || no "codice ignoto"
[ "$(stato -X POST -H "$J" -d "{\"codice\":\"$codice\",\"domanda\":0,\"scelta\":5}" "$URL/api/stanze/$stanza/voti")" = 400 ] && ok "scelta 5 rifiutata" || no "scelta"
curl -s "$URL/api/stanze/$stanza/stato" | grep -q '"votanti":1' && ok "stato conta chi ha votato" || no "conteggio"
curl -s "$URL/api/stanze/$stanza/stato" | grep -q '"voti"' && no "stato rivela i conteggi per risposta" || ok "stato senza conteggi per risposta"
[ "$(stato -X POST -H "X-Chiave: $chiave" "$URL/api/stanze/$stanza/chiudi")" = 200 ] && ok "domanda chiusa" || no "chiudi"
[ "$(stato -X POST -H "$J" -d "$voto" "$URL/api/stanze/$stanza/voti")" = 410 ] && ok "voto a domanda chiusa rifiutato" || no "voto tardivo"
curl -s -H "X-Chiave: $chiave" "$URL/api/stanze/$stanza/voti?domanda=0" | grep -q "\"codice\":\"$codice\",\"scelta\":1" && ok "elenco voti" || no "elenco"
[ "$(stato "$URL/api/stanze/$stanza/voti?domanda=0")" = 403 ] && ok "elenco voti solo con chiave" || no "elenco chiave"
[ "$(stato "$URL/api/stanze/XXXXXX/stato")" = 404 ] && ok "stanza ignota: 404" || no "404"
[ "$(stato -X OPTIONS "$URL/api/stanze")" = 204 ] && ok "preflight CORS" || no "cors"
[ "$(stato "$URL/?s=$stanza&c=$codice")" = 302 ] && ok "/ rimanda a vota.html" || no "redirect"
echo "tutto ok"
