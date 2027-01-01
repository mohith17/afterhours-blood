#!/usr/bin/env bash
# Install pinned releases inside this checkout. No system package changes.
set -euo pipefail
cd "$(dirname "$0")/.."
source scripts/env.sh
[[ $(uname -sm) == 'Linux x86_64' ]] || { echo 'Use Linux x86_64 for the pinned Sprint 1 tools.' >&2; exit 1; }
for program in clang wasm-ld curl sha256sum tar; do command -v "$program" >/dev/null || { echo "Missing $program" >&2; exit 1; }; done
mkdir -p .tools
cd .tools
fetch() {
  local archive=$1 sha=$2 url=$3
  if [[ ! -f "$archive" ]]; then
    curl -fLsS --retry 3 "$url" -o "$archive.part"
    echo "$sha  $archive.part" | sha256sum -c -
    mv "$archive.part" "$archive"
  else
    echo "$sha  $archive" | sha256sum -c -
  fi
}
releases=https://github.com/anomalyco
compiler() {
  local v=$1 file=blood-0.0.$1-linux-x86_64.tar.gz
  fetch "$file" "$2" "$releases/blood/releases/download/v0.0.$v/$file"
  mkdir -p "b$v"
  tar xzf "$file" -C "b$v"
  "./b$v/blood" --version
}
compiler 30 634709a5df3dcea0b6922ad6d48c426cfe92987f1457c4a13e678ab4915cf1ab
compiler 23 22bc7b4896607dfc0d69dab91db54416b94367b81646e77d12054f682866ec9a
fetch shot.tar.gz 3350e29dd86c7c7e4d391fabbb42e72ea6ca8f00aa669e46ac9803235e03cd3a "$releases/bloodshot/releases/download/v0.1.2/bloodshot-source-0.1.2.tar.gz"
mkdir -p shot
tar xzf shot.tar.gz -C shot --strip-components=1
revision=f3fc22cb0beab5bef698feaf274a7d472deb61af
[[ $(cat shot/scripts/BLOOD_SHA) == "$revision" ]]
fetch packages.tar.gz c60354962c04f70e8a442c07977edf244d5383e2d626469df023f9e4fc55b4f9 "https://codeload.github.com/anomalyco/blood/tar.gz/$revision"
tar xzf packages.tar.gz --strip-components=1 "blood-$revision/pkg"
fetch livekit.tar.gz 29343c0fec9fd0ef87e68fd339eb7aae4b8c9c22217db7b5695bb0290f91eb54 https://github.com/livekit/livekit/releases/download/v1.14.1/livekit_1.14.1_linux_amd64.tar.gz
tar xzf livekit.tar.gz livekit-server
