#!/bin/sh
set -e
[ -f content/build.mjs ] && node content/build.mjs && node tools/content.mjs seal
[ -f assets/Huninn.ttf ] && [ -f content/content.json ] && python3 tools/fonts.py
npx tsc --noEmit
npx vite build | tail -3
