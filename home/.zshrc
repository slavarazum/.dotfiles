# The dotfiles repo: ~/.config/mise is a symlink to the checkout, wherever it lives
export DOTFILES="${${:-$HOME/.config/mise}:A}"

# Homebrew and mise shims come from .zprofile (login shells)

# Grok CLI (its installer appends a block here; kept tidy by hand). The fpath
# entry must come before oh-my-zsh, which runs compinit once for everything.
if [[ -d "$HOME/.grok" ]]; then
  export PATH="$HOME/.grok/bin:$PATH"
  fpath=("$HOME/.grok/completions/zsh" $fpath)
fi

# --- oh-my-zsh ---------------------------------------------------------------

export ZSH="$HOME/.oh-my-zsh"

# Prompt is rendered by starship (see below), so no oh-my-zsh theme
ZSH_THEME=""

ZSH_CUSTOM="$DOTFILES/zsh"

plugins=(git)

source $ZSH/oh-my-zsh.sh

# --- Node / pnpm -------------------------------------------------------------

# node and pnpm come from mise (~/.config/mise/config.toml, or a project's
# .nvmrc / .node-version / mise.toml)
command -v mise > /dev/null && eval "$(mise activate zsh)"

# pnpm global CLIs (pnpm 11+ keeps their binaries in $PNPM_HOME/bin)
export PNPM_HOME="$HOME/Library/pnpm"
case ":$PATH:" in
  *":$PNPM_HOME/bin:"*) ;;
  *) export PATH="$PNPM_HOME/bin:$PATH" ;;
esac

# --- Shell niceties ----------------------------------------------------------

# Smarter cd: `z <dir>` jumps to the most-used matching directory
command -v zoxide > /dev/null && eval "$(zoxide init zsh)"

# Fuzzy Ctrl+R history search and Ctrl+T file picker
command -v fzf > /dev/null && source <(fzf --zsh)

# Prompt
command -v starship > /dev/null && eval "$(starship init zsh)"

# Autosuggestions + syntax highlighting (installed via Brewfile). Syntax
# highlighting goes last so it wraps every widget defined above.
[ -f "$HOMEBREW_PREFIX/share/zsh-autosuggestions/zsh-autosuggestions.zsh" ] && \
  source "$HOMEBREW_PREFIX/share/zsh-autosuggestions/zsh-autosuggestions.zsh"
[ -f "$HOMEBREW_PREFIX/share/zsh-syntax-highlighting/zsh-syntax-highlighting.zsh" ] && \
  source "$HOMEBREW_PREFIX/share/zsh-syntax-highlighting/zsh-syntax-highlighting.zsh"

# Machine-specific settings and installer-appended lines — untracked
[ -f "$HOME/.zshrc.local" ] && source "$HOME/.zshrc.local"
