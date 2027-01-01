# Optional local LLVM installation for workspaces without a system Clang.
if [[ -d .tools/llvm/usr/lib/llvm-19/bin ]]; then
  export PATH="$PWD/.tools/llvm/usr/lib/llvm-19/bin:$PATH"
  export LD_LIBRARY_PATH="$PWD/.tools/llvm/usr/lib/x86_64-linux-gnu:${LD_LIBRARY_PATH:-}"
fi
