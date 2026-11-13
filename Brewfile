# Take over apps that were installed manually instead of failing
cask_args adopt: true

# Core
brew 'git'
brew 'git-lfs'
brew 'gh'
brew 'git-delta'  # syntax-highlighted git diffs (core.pager in .gitconfig)
brew 'mise'       # Node and other runtimes (~/.config/mise/config.toml)
brew 'pnpm'
brew 'openssh'    # FIDO keys (YubiKey) — macOS's own ssh can't use them

# Shell
brew 'starship'
brew 'tmux'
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

# Code quality — also run in CI
brew 'actionlint'  # GitHub Actions linter
brew 'gitleaks'    # secret scanner (pre-commit hook in .githooks)
brew 'lychee'      # link checker
brew 'shellcheck'  # shell script linter
brew 'typos-cli'   # spell checker for code
brew 'zizmor'      # GitHub Actions security audit

# Media
brew 'ffmpeg'
brew 'whisper.cpp'  # local speech-to-text

# Dev tools
cask '1password-cli'
cask 'claude-code'
cask 'cursor'
cask 'ghostty'
cask 'ngrok'
cask 'visual-studio-code'

# iOS — simulators; Claude Code drives them through the xcodebuild and xcode MCP servers
brew 'xcodes'  # install and switch Xcode versions: xcodes install --latest --select
brew 'aria2'   # lets xcodes download Xcode much faster
brew 'mas'     # Mac App Store CLI

# Android — emulator testing; Claude Code drives it through the android-cli plugin
tap 'android/tap'
cask 'android-studio'                          # SDK, emulator, Device Manager (SDK comes from its first-run wizard)
cask 'android/tap/android-cli', trusted: true  # Google's agent CLI; third-party tap, so trusted explicitly

# Browsers — each one has an MCP server (see install.ts); Safari ships with macOS
cask 'google-chrome'
cask 'firefox'
cask 'firefox@developer-edition'
cask 'safari-technology-preview'

# Apps
cask '1password'
cask 'claude'
cask 'cleanshot'
cask 'figma'
cask 'linear'
# cask 'obsidian'
cask 'protonvpn'
cask 'raycast'
cask 'slack'
cask 'telegram'

# Fonts
cask 'font-monaspace'            # GitHub Monaspace — Neon/Argon/Xenon/Radon/Krypton
cask 'font-monaspice-nerd-font'  # Nerd Font patched Monaspace (glyphs for starship)
