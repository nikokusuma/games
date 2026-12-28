#!/bin/sh
# Menyatukan js/ menjadi game.js (sekali perintah). Perlu Node.js.
cd "$(dirname "$0")" && npm install --no-audit --no-fund && npx esbuild js/main.js --bundle --minify --format=iife --target=es2021 --legal-comments=eof --outfile=game.js
