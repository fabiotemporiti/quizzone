#!/usr/bin/env bash
# Ripubblica il Worker del voto dal telefono: ricopia vota.html, applica lo schema al database, pubblica.
# Serve solo a chi gestisce la pubblicazione (credenziali Cloudflare nell'ambiente).
set -eu
cd "$(dirname "$0")"
rm -rf public && mkdir public
cp ../vota.html public/
npx --yes wrangler@4 d1 execute quizzone --remote --file=schema.sql
npx --yes wrangler@4 deploy
