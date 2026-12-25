# What agents can reach

Claude Code gets context and control over the whole stack through plugins (MCP server + skills
bundled by the vendor), a few MCP servers of our own, CLIs and skills. Vendors' work is used from its
source, so it updates itself; this repo only adds settings on top and never holds copies. Each thing has
one owner:

- **Claude account** — plugins from the Store. They sync by themselves when Claude Code starts, so never
  list them in `claude/settings.json` → `enabledPlugins`.
- **This repo**, applied by `mise bootstrap` — apps, CLIs, Claude Code settings, the `stack` plugin (its
  servers run on this Mac) and the few plugins the Store doesn't have.
- **A project** — what only it needs, such as the `ios` and `android` plugins.

## Services

| Service | How agents reach it | Declared in |
| --- | --- | --- |
| Vercel | `vercel` plugin (MCP, skills, deploy/env commands) + `vercel` CLI | Claude account, `config.toml` |
| Convex | `convex` plugin (starts `convex mcp`); each project's own `convex` dependency | Claude account |
| Sentry | `sentry` plugin (issues, traces, Seer) | Claude account |
| Resend | `resend` plugin (domains, templates, logs; sending asks first) | Claude account |
| Polar | `polar` plugin (production + sandbox servers) | `claude/settings.json` |
| Linear | `linear` plugin | Claude account |
| Figma | `figma` plugin (design context, canvas) | Claude account |
| 1Password | `1password` plugin (secret names, never values) + `op` CLI | Claude account, Brewfile |
| CodeRabbit | `coderabbit` plugin (`/coderabbit:code-review`) + CLI | Claude account, Brewfile |
| GitHub | `gh` CLI — cheaper for agents than an MCP server | Brewfile |
| Better Auth | `better-auth-docs` MCP + skills | `plugins/stack`, `claude/skills.json` |
| Docs | `nuxt-docs`, `vue-docs`, `motion`, `threejs-resources` MCP servers | `plugins/stack` |
| Code health | `fallow` MCP + CLI | `plugins/stack`, `config.toml` |
| Design, engineering, legal, productivity | Anthropic's plugins, skills only: their connectors are blocked | Claude account, `claude/blocked-connectors.json` |
| Browsers, devices | see [devices.md](devices.md) | `plugins/stack`, `plugins/ios`, `plugins/android` |

claude.ai connectors are switched off inside Claude Code (`ENABLE_CLAUDEAI_MCP_SERVERS=false` in
`claude/settings.json`), so each service is connected once — through its plugin. They still work on
claude.ai and in the mobile app.

Some plugins are wanted only for their skills. `claude/blocked-connectors.json` blocks their own
connectors by name, so the skills keep updating and separate plugins (Linear, Figma) still work:

```sh
mise run dot:connectors                             # what is blocked
mise run dot:connectors on productivity:notion      # turn one on
mise run dot:connectors off productivity:notion     # and off again
```

It takes effect in new sessions. If an update brings a new connector, turn it off the same way
(`claude mcp list` shows it). Bootstrap replaces the whole list, so an entry made only in
`~/.claude/settings.json` won't last.

## One-time setup of the Claude account

Once per account, not per Mac:

- In the Store: Vercel, Convex, Sentry, Resend, 1Password, Linear, Figma, CodeRabbit, Modern Web Guidance,
  Frontend Design, Design, Engineering, Legal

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
