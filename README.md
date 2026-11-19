# .dotfiles

My Mac, declared in one file. [`config.toml`](config.toml) lists the runtimes, CLIs, dotfiles and
Claude Code setup; [`mise bootstrap`](https://mise.jdx.dev/bootstrap.html) applies it.

## Install

On a fresh Mac:

```sh
curl -fsSL https://raw.githubusercontent.com/slavarazum/.dotfiles/main/bootstrap.sh | sh
```

[`bootstrap.sh`](bootstrap.sh) installs Homebrew and mise, then mise clones this repo to
`~/Development/.dotfiles` and applies it:

1. apps and native CLIs from the [`Brewfile`](Brewfile)
2. dotfiles: everything in [`home/`](home) is symlinked into `$HOME`
3. node, pnpm and global CLIs from `config.toml`
4. Claude Code: plugins and settings ([`claude/`](claude)), MCP servers ([`plugins/`](plugins)), skills
5. a checklist of sign-ins still needed and anything installed outside the repo

## Update

```sh
mise bootstrap            # apply the repo again — safe to re-run, takes seconds
mise bootstrap --dry-run  # preview
```

## Docs

- [What agents can reach](docs/agents.md) — services, sign-ins, secrets
- [Skills by task](docs/skills.md) — what's installed and when to ask for it
- [Browsers and devices](docs/devices.md) — Chrome, Firefox, Safari, iOS simulator, Android emulator
- [Maintaining](docs/maintaining.md) — where to add things, updating, moving an existing Mac over

## Just the Claude Code plugins

This repo is also a plugin marketplace. To get the browser, docs and device MCP servers without the
rest:

```
/plugin marketplace add slavarazum/.dotfiles
/plugin install stack@slavarazum
```

`qruto` is the Qruto Silver theme for the desktop app, turned on per project:
`claude plugin install qruto@slavarazum --scope local` in the project, then a new session.

## Daily helpers

- `sim`, `sim-url`, `sim-shot` / `emu`, `adb-link` — iOS simulator / Android emulator
- `use-1p-key` / `use-device-key` / `ssh-mode` — git signing via 1Password or YubiKey
- `nah` / `nahlast` — throw away uncommitted work / undo the last commit
- `cb` — delete local branches already merged; `nmr` — find and delete `node_modules`
- `ports` — what's listening; `z <dir>` (zoxide), `Ctrl+R` (fzf), `p` = pnpm, `g` = git, `la` / `lt` = eza
