#!/bin/sh
# Construit le site et le publie sur la branche gh-pages
set -e
cd "$(dirname "$0")"
./build.sh
D=$(mktemp -d)
URL=$(git remote get-url origin)
git clone -q --depth 1 --branch gh-pages "$URL" "$D" 2>/dev/null || { git init -q -b gh-pages "$D"; git -C "$D" remote add origin "$URL"; }
find "$D" -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
cp -R dist/. "$D"/
git -C "$D" config user.name "Cozy Training"; git -C "$D" config user.email "training@cozypilates.net"
git -C "$D" add -A
git -C "$D" diff --cached --quiet || git -C "$D" commit -qm "Publication"
git -C "$D" push -q origin gh-pages
rm -rf "$D"
echo "Publié"
