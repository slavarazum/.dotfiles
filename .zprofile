# Login shells — every Terminal tab, and the environment GUI apps such as Claude
# Code and VS Code pick up. Runs before .zshrc.

# Homebrew on PATH (Apple Silicon)
eval "$(/opt/homebrew/bin/brew shellenv)"

# node and pnpm from mise, also for non-interactive shells (MCP servers, editors).
# .zshrc's full `mise activate` takes over in interactive shells.
command -v mise > /dev/null && eval "$(mise activate zsh --shims)"
