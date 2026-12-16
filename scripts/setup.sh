#!/usr/bin/env bash
# Prepara l'entorn de treball (local o d'un agent com Codex) i comprova que tot compila.
set -euo pipefail
cd "$(dirname "$0")/.."
npm ci
python3 -m pip install --quiet playwright
python3 -m playwright install --with-deps chromium || python3 -m playwright install chromium
node build.js grymbel
echo "Entorn a punt. Prova ràpida: python3 test/load.py"
