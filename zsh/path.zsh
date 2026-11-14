# Auto-add ./node_modules/.bin to PATH when present, so locally
# installed CLI tools (vitest, eslint, etc.) run without pnpm exec.
# Appended, never prepended: a directory's own files must not be able to
# shadow installed commands (git, sudo, …) just because the shell entered it.
autoload -Uz add-zsh-hook
_local_node_bin=""
_update_local_node_bin() {
  if [[ -n "$_local_node_bin" ]]; then
    PATH="${PATH//:$_local_node_bin/}"
    PATH="${PATH//$_local_node_bin:/}"
  fi
  if [[ -d "$PWD/node_modules/.bin" ]]; then
    _local_node_bin="$PWD/node_modules/.bin"
    export PATH="$PATH:$_local_node_bin"
  else
    _local_node_bin=""
  fi
}
add-zsh-hook chpwd _update_local_node_bin
_update_local_node_bin
