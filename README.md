# .dotfiles

My Mac, declared: apps, shell, git, runtimes and CLIs, plus Claude Code wired into the whole stack —
Vercel, Convex, Sentry, Resend, Polar, Linear, Figma, 1Password — and every browser and simulator.

## Install

On a fresh Mac:

```sh
curl -fsSL https://raw.githubusercontent.com/slavarazum/.dotfiles/main/bootstrap.sh | sh
```

It installs Xcode Command Line Tools, Homebrew and mise, clones this repo to `~/Development/.dotfiles`
and runs the installer (the same one as `pnpm sync`), which:

1. installs the [`Brewfile`](Brewfile) (apps and native CLIs)
2. symlinks everything in [`home/`](home) into `$HOME`
3. installs node, pnpm and the global CLIs from [mise's config](home/.config/mise/config.toml)
4. installs Claude Code plugins, MCP servers and skills ([`claude/`](claude), [`scripts/lib/mcp.ts`](scripts/lib/mcp.ts))
5. lists anything that still needs a one-time sign-in

If the Xcode CLT dialog appears, finish it and re-run the command. Optional macOS defaults: `pnpm macos`.

## Update

```sh
git pull && pnpm sync   # safe to re-run; pnpm sync:dry previews
```

## Docs

- [What agents can reach](docs/agents.md) — services, sign-ins, secrets, skills
- [Browsers and devices](docs/devices.md) — Chrome, Firefox, Safari, iOS simulator, Android emulator
- [Maintaining](docs/maintaining.md) — where to add things, updating, layout, CI

## Daily helpers

- `mcp ios` / `mcp android` — device MCP servers for the current project
- `sim`, `sim-url`, `sim-shot` / `emu`, `adb-link` — iOS simulator / Android emulator
- `use-1p-key` / `use-device-key` / `ssh-mode` — git signing via 1Password or YubiKey
- `nah` / `nahlast` — throw away uncommitted work / undo the last commit
- `cb` — delete local branches already merged; `nmr` — find and delete `node_modules`
- `ports` — what's listening; `jsonpp` — pretty-print JSON
- `z <dir>` (zoxide), `Ctrl+R` (fzf), `p` = pnpm, `g` = git, `la` / `lt` = eza
