# What agents can reach

Claude Code gets context and control over the whole stack through plugins (MCP server + skills
bundled by the vendor), a few MCP servers of our own, CLIs and skills. All of it is declared in this
repo and applied by `mise bootstrap`.

## Services

| Service | How agents reach it | Declared in |
| --- | --- | --- |
| Vercel | `vercel-plugin` (MCP, skills, deploy/env commands) + `vercel` CLI | `claude/settings.json`, `config.toml` |
| Convex | `convex` plugin (starts `convex mcp`); each project's own `convex` dependency | `claude/settings.json` |
| Sentry | `sentry` plugin (issues, traces, Seer) | `claude/settings.json` |
| Resend | `resend` plugin (domains, templates, logs; sending asks first) | `claude/settings.json` |
| Polar | `polar` plugin (production + sandbox servers) | `claude/settings.json` |
| Linear | `linear` plugin | `claude/settings.json` |
| Figma | `figma` plugin (design context, canvas) | `claude/settings.json` |
| 1Password | `1password` plugin (secret names, never values) + `op` CLI | `claude/settings.json`, Brewfile |
| CodeRabbit | `coderabbit` plugin (`/coderabbit:code-review`) + CLI | `claude/settings.json`, Brewfile |
| GitHub | `gh` CLI — cheaper for agents than an MCP server | Brewfile |
| Better Auth | `better-auth-docs` MCP + skills | `plugins/stack`, `claude/skills.json` |
| Docs | `nuxt-docs`, `vue-docs`, `motion`, `threejs-resources` MCP servers | `plugins/stack` |
| Code health | `fallow` MCP + CLI | `plugins/stack`, `config.toml` |
| Browsers, devices | see [devices.md](devices.md) | `plugins/stack`, `plugins/ios`, `plugins/android` |

claude.ai connectors are switched off inside Claude Code (`ENABLE_CLAUDEAI_MCP_SERVERS=false` in
`claude/settings.json`), so each service is connected once — through its plugin. They still work on
claude.ai and in the mobile app.

## One-time sign-ins

`mise bootstrap` ends by listing what still needs signing in, with the command for each
(`mise run dot:doctor` shows it any time):

- `gh auth login`, `vercel login`, `coderabbit auth login`
- 1Password ▸ Settings ▸ Developer: **Integrate with 1Password CLI** and **Integrate with MCP clients**
- In Claude Code, `/mcp` → sign in to Vercel, Sentry, Resend, Polar, Linear, Figma (browser OAuth)

## Secrets

- **Project env vars** live in Vercel. `vercel env pull` writes `.env.local`; the Vercel plugin's
  env-vars skill knows the flow, including Convex deploy keys and the AI Gateway key.
- **Personal tokens** live in 1Password. Run tools with `op run -- <cmd>`, or let the 1Password plugin
  mount a Developer Environment as `.env` — agents see names and paths, never values.
- Nothing secret is committed: the gitleaks pre-commit hook and CI scan every change.

## Skills

`claude/skills.json` lists the skills by source repo and the agents they're linked into; `mise bootstrap`
installs what's missing. [skills.md](skills.md) says what each is for. After `skills add …` or
`skills remove …`, run `mise run dot:skills-save` and commit.

## Custom agents and instructions

`home/.claude/CLAUDE.md` (global instructions) and `home/.claude/agents/` are symlinked into `~/.claude`,
so edits from Claude Code land in the repo.
