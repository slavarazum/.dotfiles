# Maintaining

Every concern has one declarative file; `pnpm sync` applies them all and is safe to re-run.

## To add…

| What | Where | Then |
| --- | --- | --- |
| A Mac app or native CLI | `Brewfile` (`cask '…'` / `brew '…'`; third-party casks get `trusted: true`) | `pnpm sync` |
| A runtime or npm-based CLI | `home/.config/mise/config.toml` (`"npm:<pkg>" = "latest"`) | `mise install` |
| A dotfile | `home/<path as in $HOME>` — every file there is symlinked | `pnpm sync` |
| A Claude Code plugin | `claude/settings.json` → `enabledPlugins` (+ `extraKnownMarketplaces` for a new marketplace) | `pnpm sync` |
| An MCP server | `scripts/lib/mcp.ts` → `alwaysOn`, or an `onDemand` group for per-project ones | `pnpm sync` |
| A skill | `skills add <repo> -g -s <name>` | `skills-save`, commit |
| A shell alias or function | `zsh/*.zsh` (oh-my-zsh loads them as `ZSH_CUSTOM`) | `exec zsh` |
| A shell command in TypeScript | `scripts/bin/<name>.ts` — becomes the `<name>` command | — |
| Machine-only settings | untracked `~/.zshrc.local`, `~/.gitconfig.local`, `~/.ssh/config.d/*.conf` | — |

Claude Code rewrites `~/.claude/settings.json`, so `claude/settings.json` is **merged** into it (only
missing keys are added; local values win) instead of linked. Copy local changes you want to keep into
the repo by hand.

## Updating

```sh
git pull && pnpm sync   # everything declared here
mise up                 # node, pnpm and the npm CLIs
skills update -g        # skills
```

Homebrew updates itself during `brew bundle`; plugins update from their marketplaces.

## Layout

| Path | Purpose |
| --- | --- |
| `bootstrap.sh` | Fresh Mac: Xcode CLT, Homebrew, mise, clone, then `scripts/install.ts` |
| `scripts/install.ts` | The installer `pnpm sync` runs; `--dry-run` previews |
| `scripts/macos.ts` | Optional macOS defaults (`pnpm macos`) |
| `scripts/lib/` | Shared code: `utils.ts` (logging, `run`, `probe`, `link`, `mergeJson`), `mcp.ts`, `skills.ts` |
| `scripts/bin/` | TypeScript shell commands: `mcp`, `skills-save`, `ports`, `jsonpp`, `hello` |
| `home/` | Dotfiles, mirrored into `$HOME` by symlinks |
| `claude/` | Claude Code settings (merged) and the skills manifest |
| `zsh/` | Aliases, functions, PATH hooks, iOS/Android helpers |
| `.githooks/` | gitleaks pre-commit hook (enabled by the installer) |

TypeScript runs natively in Node (no build step): types must be erasable — no `enum`, `namespace` or
parameter properties — and local imports keep the `.ts` extension. `pnpm typecheck` covers `scripts/`.

## CI

`.github/workflows/ci.yml` runs on macOS for every push: gitleaks over the full history, shellcheck,
`zsh -n`, actionlint, zizmor, typecheck and an installer dry run.
