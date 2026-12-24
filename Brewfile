# Take over apps that were installed manually instead of failing
cask_args adopt: true

# Core
brew 'git'
brew 'git-lfs'
brew 'gh'
brew 'git-delta'  # syntax-highlighted git diffs (core.pager in .gitconfig)
brew 'mise'       # applies this repo (config.toml): runtimes, CLIs, dotfiles
brew 'openssh'    # FIDO keys (YubiKey) — macOS's own ssh can't use them
brew 'ykman'      # YubiKey settings (PINs, FIDO credentials, OTP slots)

# Shell
brew 'starship'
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
brew 'ripgrep'  # modern grep
brew 'zoxide'   # smarter cd

# Code quality — also run in CI
brew 'actionlint'  # GitHub Actions linter
brew 'gitleaks'    # secret scanner (pre-commit hook in .githooks)
brew 'lychee'      # link checker
brew 'osv-scanner' # known vulnerabilities in dependencies
brew 'shellcheck'  # shell script linter
brew 'typos-cli'   # spell checker for code
brew 'zizmor'      # GitHub Actions security audit

# Media
brew 'ffmpeg'
brew 'whisper.cpp'  # local speech-to-text
brew 'yt-dlp'       # video and audio downloads

# Dev tools
cask '1password-cli'
cask 'claude-code'
cask 'coderabbit'   # AI code review CLI (coderabbit plugin: /coderabbit:code-review)
cask 'grok-build-app'  # Cursor, under its new name
cask 'ghostty'
cask 'ngrok'
cask 'visual-studio-code'

# iOS — simulators; Claude Code drives them through the `ios` plugin
brew 'xcodes'  # install and switch Xcode versions: xcodes install --latest --select
brew 'ios-webkit-debug-proxy'  # inspect Safari and web views on iOS
tap 'blacktop/tap'
brew 'blacktop/tap/ipsw', trusted: true  # iOS/macOS firmware research; third-party tap

# Android — emulator testing; Claude Code drives it through the android-cli and `android` plugins
tap 'android/tap'
cask 'android-studio'                          # SDK, emulator, Device Manager (SDK comes from its first-run wizard)
cask 'android/tap/android-cli', trusted: true  # Google's agent CLI; third-party tap, so trusted explicitly

# Browsers — each one has an MCP server (plugins/stack); Safari ships with macOS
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
cask 'tailscale-app'  # mesh VPN; Rex reaches the other Mac through its own built-in Tailscale
cask 'telegram'

# Mac App Store — needs a signed-in App Store account
brew 'mas'
mas 'Spark', id: 6445813049  # email

# Fonts
cask 'font-monaspace'            # GitHub Monaspace — Neon/Argon/Xenon/Radon/Krypton
cask 'font-monaspice-nerd-font'  # Nerd Font patched Monaspace (glyphs for starship)
