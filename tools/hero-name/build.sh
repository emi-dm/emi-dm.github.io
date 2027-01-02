#!/bin/sh
# Tests the engine and builds the WebAssembly module the site serves.
# Needs Blood 0.0.30, clang and wasm-ld. Set BLOOD if it is not in PATH.
set -eu
cd "$(dirname "$0")"
BLOOD="${BLOOD:-blood}"
DB="${BLOOD_DB:-${TMPDIR:-/tmp}/hero-name-blood}"
OUT=../../www/personal/hero-name
"$BLOOD" --db "$DB" check .
"$BLOOD" --db "$DB" test --all-reaching
"$BLOOD" --db "$DB" build hero_name.root -o "$OUT/name.wasm" --emit cdylib --target wasm32-unknown-unknown --opt 3
chmod 644 "$OUT/name.wasm"
