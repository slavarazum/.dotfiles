#!/bin/sh
#
# Set up a fresh Mac:
#   curl -fsSL https://raw.githubusercontent.com/slavarazum/.dotfiles/main/bootstrap.sh | sh
#
# Installs the two prerequisites (Homebrew, mise), then lets mise clone this repo
# and apply config.toml. After that, everything is `mise bootstrap`.

set -e

DOTFILES="${DOTFILES:-$HOME/Development/.dotfiles}"
REPO="https://github.com/slavarazum/.dotfiles.git"

info() { printf '\033[34m▸ %s\033[0m\n' "$1"; }

# Homebrew (its installer also installs the Xcode Command Line Tools, which provide git)
if [ ! -x /opt/homebrew/bin/brew ]; then
  info "Installing Homebrew"
  /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
fi
eval "$(/opt/homebrew/bin/brew shellenv)"

if ! command -v mise > /dev/null 2>&1; then
  info "Installing mise"
  brew install mise
fi

# Clones the repo (or reuses the checkout), links ~/.config/mise to it and applies it
info "Applying $REPO"
exec mise bootstrap --from "$REPO" --from-dir "$DOTFILES" --config-dir . --yes
