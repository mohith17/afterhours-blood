#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
source scripts/env.sh
export PATH="$PWD/.tools/b30:$PATH"
[[ $(blood --version) == 'blood 0.0.30 '* ]] || { echo 'Run npm run setup first.' >&2; exit 1; }
mkdir -p build public
for part in client server; do
  (cd "$part"; blood check; blood lint; blood test)
done
(cd client; blood build --target wasm32 --emit cdylib -o ../public/chai.wasm)
(cd server; blood build -o ../build/rooftop)
