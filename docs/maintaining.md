# Maintaining

[`config.toml`](../config.toml) is mise's global config: `~/.config/mise` is a symlink to this repo.
`mise bootstrap` applies it and is safe to re-run.

## To add…

| What | Where | Then |
| --- | --- | --- |
| A Mac app or native CLI | `Brewfile`: `brew bundle add package_name --file ~/.config/mise/Brewfile` (`--cask` for apps; third-party casks get `trusted: true`) | `mise bootstrap` |
| A runtime or npm-based CLI | `config.toml` → `[tools]`: `mise use -g npm:package_name` | nothing: it installs the tool and writes the line |
| A dotfile | `home/<path as in $HOME>`. Inside `.config`, `.claude` or `.ssh` that's all; a new top-level file also needs a line in `config.toml` → `[dotfiles]` | `mise bootstrap` |
| A Claude Code plugin | The Store in the Claude app; it syncs to every Mac | restart Claude Code |
| A plugin the Store doesn't have | `claude/settings.json` → `enabledPlugins` + `extraKnownMarketplaces` (an HTTPS `git` source, `autoUpdate`) | `mise bootstrap`, restart Claude Code |
| A plugin's skills without its connectors | The plugin as above, never a copy; then `mise run dot:connectors off plugin:connector` for each | restart Claude Code |
| An MCP server | `plugins/stack/.mcp.json` (or `plugins/ios`, `plugins/android`), and bump `version` in that plugin's `plugin.json` | `claude plugin update stack@slavarazum` |
| A skill | `skills add <repo> -g -s <name>` | `mise run dot:skills-save`, commit |
| A shell alias or function | `zsh/*.zsh` (oh-my-zsh loads them as `ZSH_CUSTOM`) | `exec zsh` |
| A macOS preference | `config.macos.toml` | `mise run dot:macos` |
| Machine-only settings | untracked `~/.zshrc.local`, `~/.gitconfig.local`, `~/.ssh/config.d/*.conf` | — |

Claude Code rewrites `~/.claude/settings.json`, so it isn't symlinked. mise merges three files into it:
`claude/settings.json` and `claude/blocked-connectors.json` are enforced (the repo's value wins for the keys they list) and
`claude/defaults.json` only fills in keys that are missing, so preferences you change locally stay.

## Commands

```sh
mise run dot:sync          # the one to remember: pull this repo, update everything, apply it

# Its parts, when you need just one
mise bootstrap             # apply everything
mise bootstrap status      # what differs from the repo
mise up                    # update node, pnpm and the npm CLIs
brew upgrade               # update apps (bootstrap only installs what's missing)
skills update -g           # update skills
mise run dot:doctor        # sign-ins, setup steps, anything installed outside the repo
mise run dot:macos         # optional macOS preferences (config.macos.toml)
mise run dot:macos-system  # one-time sudo settings: Safari WebDriver, power
```

## Moving a Mac that used the old installer

```sh
cd ~/Development/.dotfiles && git pull
rm -rf ~/.config/mise && ln -s "$PWD" ~/.config/mise
mise bootstrap --force-dotfiles
```

`--force-dotfiles` replaces files that already exist where a symlink should go, such as an old `~/.hushlogin`.

Then run `mise run dot:doctor`. Its **Outside the repo** section lists every tool the old setup left behind: copies on `PATH` from other installers, Homebrew packages missing from the `Brewfile`, old mise versions, npm globals, user-scope MCP servers and extra shell startup files. Each line ends with the command that keeps it in the repo or removes it.

## Layout

| Path | Purpose |
| --- | --- |
| `config.toml` | The machine: tools, Brewfile hook, dotfile links, Claude settings merge, final task |
| `config.macos.toml` | Optional macOS preferences, applied only by `mise run dot:macos` |
| `Brewfile` | Apps and native CLIs |
| `bootstrap.sh` | Fresh Mac: Homebrew, mise, then `mise bootstrap --from` this repo |
| `home/` | Dotfiles, mirrored into `$HOME` by symlinks |
| `claude/` | Claude Code settings (enforced + defaults), blocked connectors and the skills list |
| `plugins/`, `.claude-plugin/` | This repo as a Claude Code plugin marketplace: `stack`, `ios`, `android` |
| `tasks/dot/` | Small shell tasks: `sync`, `connectors`, `skills`, `skills-save`, `doctor`, `macos`, `macos-system` |
| `zsh/` | Aliases, functions, PATH hooks, iOS/Android helpers |
| `.githooks/` | gitleaks pre-commit hook (the repo is public) |

## CI

`.github/workflows/ci.yml` runs on macOS for every push: gitleaks over the full history, shellcheck,
`zsh -n`, actionlint, zizmor, a bootstrap dry run, then a real run of the dotfiles and tools steps on
the clean runner.
