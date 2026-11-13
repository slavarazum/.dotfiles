# Take over apps that were installed manually instead of failing
cask_args adopt: true

# Core
brew 'git'
brew 'git-lfs'
brew 'gh'
brew 'git-delta'  # syntax-highlighted git diffs (core.pager in .gitconfig)
brew 'mise'       # Node and pnpm (~/.config/mise/config.toml)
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
brew 'btop'     # process and resource monitor
brew 'dust'     # disk usage tree
brew 'jq'       # JSON processor
brew 'oha'      # HTTP load testing
brew 'ripgrep'  # modern grep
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
cask 'coderabbit'   # AI code review CLI (coderabbit plugin: /coderabbit:review)
cask 'cursor'
cask 'ghostty'
cask 'ngrok'
cask 'visual-studio-code'

# iOS — simulators; Claude Code drives them through the xcodebuild and xcode MCP servers (`mcp ios`)
brew 'xcodes'  # install and switch Xcode versions: xcodes install --latest --select

# Android — emulator testing; Claude Code drives it through the android-cli plugin (+ `mcp android`)
tap 'android/tap'
cask 'android-studio'                          # SDK, emulator, Device Manager (SDK comes from its first-run wizard)
cask 'android/tap/android-cli', trusted: true  # Google's agent CLI; third-party tap, so trusted explicitly

# Browsers — each one has an MCP server (scripts/lib/mcp.ts); Safari ships with macOS
cask 'google-chrome'
cask 'firefox'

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
