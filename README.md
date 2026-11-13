# .dotfiles

My macOS setup — shell, git, Homebrew packages, and system defaults.
Bootstrapped by a single shell script, orchestrated by TypeScript (Node runs `.ts` natively — no build step).

## Install

On a fresh Mac:

```sh
curl -fsSL https://raw.githubusercontent.com/slavarazum/.dotfiles/main/bootstrap.sh | sh
```

That's it. [`bootstrap.sh`](bootstrap.sh) is shell only because a fresh Mac has no Node yet — it installs Xcode Command Line Tools, Homebrew, and mise (for Node and pnpm), clones this repo to `~/Development/.dotfiles`, then hands off to [`scripts/install.ts`](scripts/install.ts), which does the real work:

1. installs everything in the [`Brewfile`](Brewfile) (existing apps are adopted, not reinstalled; third-party
   casks are marked `trusted: true` there)
2. checks Xcode, iOS simulator runtimes and the Android SDK, and says what's missing
3. installs oh-my-zsh (without touching the shell or `.zshrc`)
4. symlinks `.zprofile`, `.zshrc`, `.gitconfig`, `.inputrc`, `~/.config/*` (starship, Ghostty, gh, mise) and `~/.claude/CLAUDE.md`
   — anything already there is backed up to `~/.dotfiles-backup/<timestamp>/`
5. enables the gitleaks pre-commit hook in this repo, installs Node and pnpm with mise, then the global pnpm CLIs
6. sets up Claude Code: merges [`.claude/settings.json`](.claude/settings.json) into `~/.claude/settings.json`,
   installs the plugins it enables, and adds or updates the always-on MCP servers in [`scripts/lib/mcp.ts`](scripts/lib/mcp.ts)

If the Xcode CLT dialog appears, finish it and re-run the same command.

Manual steps on a fresh Mac (`pnpm sync` warns until they're done):

- open Android Studio once and finish its setup wizard — it installs the Android SDK, the emulator and a virtual device
- install Xcode (`xcodes install --latest --select`), then `sudo xcodebuild -runFirstLaunch`
- Safari ▸ Settings ▸ Advanced ▸ "Show features for web developers" (`pnpm macos` does the rest of Safari's setup)

Claude's settings are merged, not linked, because Claude Code rewrites the file on every settings change
and replaces a symlink with a plain file. The merge only adds what's missing — a setting you changed
locally keeps its value. Copy local changes you want to keep into the repo by hand.

Already cloned? Run steps directly:

```sh
pnpm sync:dry    # preview what would happen
pnpm sync        # brew bundle + symlinks
```

## macOS defaults

Optional, curated system preferences (Finder, Dock, keyboard, security, power):

```sh
pnpm macos       # or: node scripts/macos.ts [--dry-run]
```

Prompts for the computer name; some changes need a logout to apply.

## Custom commands

Small utilities written in TypeScript and run straight from zsh — no build step, no `tsx`:

```sh
hello Slava --loud          # smoke test: args, flags, exit codes
ports                       # what's listening on TCP — ports 3000, ports node
curl -s ipinfo.io | jsonpp  # pretty-print JSON from a pipe or a file
```

To add one, create the file — that's the whole procedure:

```sh
$EDITOR scripts/bin/mycmd.ts   # then: mycmd
```

Every `scripts/bin/*.ts` becomes a command of the same name. No symlink, no `chmod`, no `PATH` entry:
[`oh-my-zsh-custom/commands.zsh`](oh-my-zsh-custom/commands.zsh) defines a zsh function per script at
startup, and falls back to a `command_not_found_handler` so a script written in an already-open shell
works immediately, without `reload`.

(Why not just drop executables on `PATH`? Node strips types only from files ending in `.ts`, so an
extensionless executable can't be TypeScript — even with `--experimental-strip-types`. Doing the name
mapping in zsh keeps both the clean command name and the single source file.)

Shared helpers (`step`, `ok`, `run`, `probe`) live in [`scripts/lib/utils.ts`](scripts/lib/utils.ts);
`pnpm typecheck` covers everything under `scripts/`.

Two constraints from native type stripping: types must be erasable (no `enum`, no `namespace`, no
constructor parameter properties) and local imports need the `.ts` extension.

## What's inside

| Path | Purpose |
| --- | --- |
| `bootstrap.sh` | Prerequisites only (Xcode CLT, Homebrew, mise, clone) — the `curl` target |
| `scripts/install.ts` | Main installer: brew bundle, symlinks, pnpm globals, Claude plugins and MCP servers |
| `scripts/lib/mcp.ts` | Claude Code MCP servers: always-on browsers, per-project device groups |
| `scripts/macos.ts` | Curated macOS `defaults`, machine name prompt |
| `scripts/bin/` | TypeScript commands — each file becomes a shell command of the same name |
| `Brewfile` | CLI tools, apps, fonts — optional extras commented at the bottom |
| `.zprofile` | Login shells: Homebrew and mise shims on `PATH` (also seen by GUI apps and MCP servers) |
| `.zshrc` | oh-my-zsh + starship, mise, pnpm, zoxide, fzf, autosuggestions; sources untracked `~/.zshrc.local` |
| `oh-my-zsh-custom/` | Aliases, functions, PATH, SSH-mode switcher (`ZSH_CUSTOM`) |
| `.gitconfig` | 1Password SSH signing, delta, rebase pull, rerere, zdiff3; includes untracked `~/.gitconfig.local` |
| `.config/starship.toml` | Prompt with dirty/clean branch styling |
| `.config/ghostty/config` | Ghostty terminal (Nerd Font + room for more) |
| `.config/gh/config.yml` | GitHub CLI preferences and aliases |
| `.config/mise/config.toml` | Global runtime versions (Node LTS) |
| `oh-my-zsh-custom/android.zsh` | Android SDK on `PATH`, `emu` and `adb-link` |
| `oh-my-zsh-custom/ios.zsh` | `sim`, `sim-url`, `sim-shot` for the iOS simulator |
| `.claude/CLAUDE.md` | Global instructions for Claude Code — linked to `~/.claude/CLAUDE.md` |
| `.claude/settings.json` | Claude Code preferences and plugins — merged into `~/.claude`, not linked |
| `.ssh/config` | 1Password SSH agent + YubiKey mode switcher; private hosts go in untracked `~/.ssh/config.d/*.conf` |
| `.githooks/pre-commit` | gitleaks secret scan before every commit (this repo is public) |
| `.github/workflows/ci.yml` | gitleaks, shellcheck, actionlint, zizmor, typecheck and an installer dry run on macOS |
| `.inputrc` | Readline config for bash and other GNU-readline tools |

## Daily helpers

- `use-1p-key` / `use-device-key` / `ssh-mode` — switch git signing between 1Password and YubiKey
- `nah` / `nahlast` — throw away uncommitted work / undo last commit
- `cb` — delete local branches already merged into main
- `nmr` — find and interactively delete `node_modules` directories
- `z <dir>` — jump to frecent directories (zoxide), `Ctrl+R` — fuzzy history (fzf)
- `p` = pnpm, `g` = git, `la` = eza long listing, `ncu` — interactive dependency updates

## Testing on devices and browsers with Claude Code

Every engine and device has an MCP server ([`scripts/lib/mcp.ts`](scripts/lib/mcp.ts)). Browsers are on in every
session and start only when used; device servers are turned on per project:

```sh
mcp                  # what's on in this directory
mcp ios              # xcodebuild + xcode servers for this project (mcp ios off to remove)
mcp android          # chrome-devtools-android for this project
```

| Target | Driven by | Notes |
| --- | --- | --- |
| Chrome | `chrome-devtools` MCP, `agent-browser` CLI | clean profile; Lighthouse and performance traces |
| Your own Chrome | Claude in Chrome extension | your logins and open tabs |
| Firefox | `firefox-devtools` MCP (Mozilla) | temporary profile that trusts the macOS keychain (portless HTTPS) |
| Safari | `safari` MCP — Apple's `safaridriver --mcp` | built into Safari 27+; isolated automation window |
| iOS simulator | `mcp ios`: XcodeBuildMCP, Apple's `xcode` bridge | boot, build, run, screenshot, tap; `xcode` needs Xcode open |
| Android emulator | `android-cli` plugin, `mcp android` | after `emu` + `adb-link` |

Dev servers run through [portless](https://github.com/vercel-labs/portless), so pages are HTTPS `<app>.localhost`
URLs signed by portless's local CA. Chrome, Safari and Firefox trust it through the macOS keychain, `sim`
installs it in the iOS simulator, and the Android emulator gets the app's own port over plain HTTP.

### iOS simulator

```sh
sim                  # boot the newest "iPhone NN Pro" (or: sim "iPhone Air"; or set SIM_DEVICE)
sim-url              # open this directory's portless app in its Safari (or: sim-url <app> / <url>)
sim-shot             # screenshot to the Desktop
```

Inspect the simulator's Safari from Safari on the Mac: Develop ▸ *simulator name*.

### Android emulator

Claude drives the emulator through Google's `android-cli` plugin (screenshots, taps, typing, layout) and
inspects the page in the emulator's Chrome through the `chrome-devtools-android` MCP server (`mcp android`).

```sh
emu                  # start the first virtual device in its own window (or: emu <avd>)
adb-link             # this directory's portless app → emulator http://localhost:<its port>, DevTools on :9333
adb-link 3000        # or a plain port
```

Then ask Claude, e.g. "open http://localhost:<port> in Chrome on the emulator and check the layout".
Run `adb-link` again after restarting the emulator — the port mappings don't survive a restart.

## Updating

```sh
cd ~/Development/.dotfiles
git pull
pnpm sync        # idempotent — safe to re-run anytime
```
