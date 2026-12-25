# Skills: what you have, by task

109 skills are listed in `claude/skills.json`, plus the ones that come with plugins. Claude picks them
up from what you ask, but naming one makes sure it's used: "use `tdd`", or `/tdd`. The ones marked ★
are the ones you've used most.

## Before building

| When | Ask for |
| --- | --- |
| You have an idea and want holes poked in it | `grill-me` (or `grill-with-docs` to also write ADRs and a glossary) |
| Turning a plan into a spec, then tickets | `to-spec`, `to-tickets` |
| A decision someone else has to make | `to-questionnaire` |
| Naming things and shaping modules | `domain-modeling`, `codebase-design` |
| A question that needs real sources | `research` |
| Handing work to another agent or session | `handoff` |

## Building (Vue, Nuxt)

| When | Ask for |
| --- | --- |
| Vue components, composables, router, debugging | `vue-best-practices`, `vue`, `vue-router-best-practices`, `vue-debug-guides`, `create-adaptable-composable` |
| "Is there a VueUse function for this?" | `vueuse-functions` |
| Nuxt apps, server routes, modules | `nuxt`, `nitro`, `nuxt-modules`, `nuxt-content`, `nuxt-studio`, `nuxt-i18n`, `nuxt-seo` |
| Auth | `better-auth-best-practices`, `better-auth-security-best-practices`, `nuxt-better-auth`, `oauth` (providers with portless URLs) |
| Tooling | `vite`, `vitest`, `pnpm`, `antfu` (project conventions), `portless` |
| Anything touching HTML, CSS or browser APIs | ★ `modern-web-guidance` |

## Tests, bugs, code health

| When | Ask for |
| --- | --- |
| Building test-first | `tdd`, `vue-testing-best-practices`, `playwright-best-practices` |
| A bug you can't pin down | `diagnosing-bugs` |
| Dead code, duplication, architecture drift | `fallow`, `dry-refactoring`, `improve-codebase-architecture` |
| A second opinion on the whole codebase | `improve` (writes plans for other agents to carry out) |
| Review before pushing | `/coderabbit:code-review`, `/code-review` |
| Issues and outside PRs piling up | `triage`, `antfu-create-pr` |

## Interface design

| When | Ask for |
| --- | --- |
| New UI that shouldn't look templated | ★ `frontend-design`, `design-taste-frontend`, `impeccable` |
| Reviewing a screen end to end | `better-interface`, `interface-review`, `web-design-guidelines`, `userinterface-wiki` |
| One aspect at a time | `better-layout`, `better-typography`, `better-colors`, `better-ui`, `better-accessibility`, ★ `better-writing` (interface copy) |
| Trying options side by side | `variant`, `prototype` |
| Every state of a component, and worst-case data | `state-machine`, `break`, `break-ui` |
| From a Figma file or screenshot | `build-design`, `figma:figma-design-to-code` |
| "How did they build that?" | `explain-interface` |
| Making a web app feel native on phones | `mobile-native`, `apple-design` |

## Motion and 3D

| When | Ask for |
| --- | --- |
| Adding an animation | `animate`, `motion` (finds the right skill on Motion's own server), `emil-design-eng` |
| Reviewing or improving existing motion | `review-animations`, `improve-animations`, `find-animation-opportunities` |
| Janky animation | `animation-performance` |
| You can't name the effect | `animation-vocabulary` |
| Three.js and WebGPU | `threejs-*` (fundamentals, shaders, materials, lighting, …), `vgpu` |

## Shipping and operating

| When | Ask for |
| --- | --- |
| A slow page | `web-perf` (uses Chrome DevTools), `core-web-vitals` |
| Checking a page in a real browser | `agent-browser`, or just name the browser: Chrome, Firefox, Safari |
| Deploys, env vars, logs | Vercel plugin: `/vercel:deploy`, `/vercel:env`, `/vercel:status` |
| A production error | `sentry:sentry-debug-issue` |
| Email | `resend:resend`, `resend:react-email`, `resend:email-best-practices` |
| Billing | `polar:polar-integration`, `polar:polar-testing` (sandbox) |
| Convex schema, functions, auth | the `convex:*` skills |
| Secrets in a `.env` | `1password:1password-environments` |

## Writing

| When | Ask for |
| --- | --- |
| Interface copy, docs, messages | ★ `better-writing` |
| Prompts, skills, CLAUDE.md | ★ `writing-for-agents` |
| Marketing pages | `copywriting`, `copy-editing` |
| Learning something new in this codebase | `teach` |

## Product and growth (comics.my, text.fast)

| When | Ask for |
| --- | --- |
| Launching | `launch`, `product-marketing`, `marketing-ideas` |
| Pricing and paywalls | `pricing`, `paywalls` |
| Sign-up to first value | `signup`, `onboarding`, `emails`, `cro` |
| Being found | `seo-audit`, `ai-seo`, `schema`, `site-architecture`, `content-strategy` |
| Knowing what users do and want | `analytics`, `customer-research` |
| Social posts, images, video | `social`, `image`, `video` |

## Managing the list

```sh
skills add <owner/repo> -g -s <name>    # install one, then:
mise run dot:skills-save                # record it in claude/skills.json
mise run dot:skills --prune             # remove what the list doesn't have
```

Don't list a skill that a plugin already brings (`modern-web-guidance`, `frontend-design`).

Removed on purpose, easy to bring back: the sales-team marketing set (`coreyhaines31/marketingskills`:
ads, cold-email, revops, …), extra style packs from `Leonxlnx/taste-skill`, and skills for tools you
don't use (Pinia, VitePress, NuxtHub, Regle).
