# Take over apps that were installed manually instead of failing
cask_args adopt: true

# Core
brew 'git'
brew 'git-lfs'
brew 'gh'
brew 'node'
brew 'pnpm'

# Shell
brew 'starship'
brew 'zsh-autosuggestions'
brew 'zsh-syntax-highlighting'

# CLI toolbox
brew 'bat'      # cat with syntax highlighting
brew 'eza'      # modern ls
brew 'fd'       # modern find
brew 'fzf'      # fuzzy finder
brew 'htop'     # process viewer
brew 'jq'       # JSON processor
brew 'ncdu'     # interactive disk usage
brew 'oha'      # HTTP load testing
brew 'ripgrep'  # modern grep
brew 'tree'     # directory trees
brew 'xh'       # friendly HTTP client (httpie-compatible)
brew 'zoxide'   # smarter cd

# Dev tools
cask '1password-cli'
cask 'claude-code'
cask 'cursor'
cask 'ghostty'
cask 'ngrok'
cask 'visual-studio-code'

# Android — emulator testing; Claude Code drives it through the android-cli plugin
tap 'android/tap'
cask 'android-studio'           # SDK, emulator, Device Manager (SDK comes from its first-run wizard)
cask 'android/tap/android-cli'  # Google's agent CLI; untrusted tap, so install.ts trusts it first

# Apps
cask '1password'
cask 'claude'
cask 'cleanshot'
cask 'figma'
cask 'google-chrome'
cask 'linear'
# cask 'obsidian'
cask 'protonvpn'
cask 'raycast'
cask 'slack'
cask 'telegram'

# Fonts
cask 'font-monaspace'            # GitHub Monaspace — Neon/Argon/Xenon/Radon/Krypton
cask 'font-monaspice-nerd-font'  # Nerd Font patched Monaspace (glyphs for starship)
