#!/usr/bin/env bash
# Build the pure geometry batch only. No desktop, video or GPU host linking.
set -euo pipefail
cd "$(dirname "$0")/.."
source scripts/env.sh
root=$PWD
out="$root/build/model"
mkdir -p "$out/src" "$out/pkg" public
if [[ ! -f "$out/.prepared" ]]; then
  cp -R .tools/pkg/{abi,ui,audio,color,timeline,noise,math,materials,motion} "$out/pkg/"
  sed -i '/^        linux: Link {/,/^        }$/d' "$out/pkg/ui/package.blood"
  sed '/"tools",/d' .tools/shot/workspace.blood > "$out/workspace.blood"
  manifest=.tools/shot/src/package.blood
  {
    sed '/^    ffi:/,$d' "$manifest"
    echo '    batches: ['
    grep 'Batch { name: "core"' "$manifest"
    echo '        Batch { name: "cup", marks: [.Leaf], include: ["src/cup.blood"] }'
    echo '    ]'
    echo '}'
  } > "$out/src/package.blood"
  for pattern in $(grep 'Batch { name: "core"' "$manifest" | grep -o 'src/[^"]*\.blood'); do
    mkdir -p "$out/$(dirname "$pattern")"
    cp .tools/shot/$pattern "$out/$(dirname "$pattern")/"
  done
  touch "$out/.prepared"
fi
cp art/cup.blood "$out/src/"
cd "$out"
"$root/.tools/b23/blood" build bloodshot.cup.main -o export-cup
./export-cup
cp cup.glb "$root/public/"
