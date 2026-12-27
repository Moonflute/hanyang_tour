#!/bin/sh
# Optional. The prebuilt module is included in the checkout.
set -eu
cd "$(dirname "$0")"
"${CC:-clang}" --target=wasm32 -O3 -ffast-math -mnontrapping-fptoint -mbulk-memory -ffreestanding -nostdlib -Wall -Wextra \
  -Wl,--no-entry,--strip-all,--allow-undefined,--export=__heap_base,--export-memory \
  -o paper.wasm paper.c
chmod 644 paper.wasm
