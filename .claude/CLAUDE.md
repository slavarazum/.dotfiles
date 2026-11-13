# Primary stack

Default to this stack unless a project says otherwise:

- **Vue 3** with Composition API and `<script setup lang="ts">`; **Nuxt** for apps; **VueUse** composables before hand-rolling utilities.
- **Vite** for builds, **Vitest** for tests. When running tests, use `vitest run` (or `--no-watch`) so the process exits.
- **pnpm** for packages and global CLIs.
- **portless** for dev servers (`portless run <cmd>` → `https://<name>.localhost`) instead of hard-coded ports.

# Browser tools

Pick by task, regardless of any skill claiming priority:

- **Claude in Chrome** (`mcp__claude-in-chrome__*`): anything in my real Chrome — logged-in sites, my open tabs, quick look-arounds.
- **agent-browser** (CLI): isolated, scripted runs — testing and QA of local/dev apps, screenshots, repeatable flows. Not for sites that need my logins.
- **chrome-devtools** (MCP): performance traces, Core Web Vitals, Lighthouse, memory and network debugging (used by the `web-perf` skill). Runs a clean temporary profile so extensions don't skew measurements.
- **firefox-devtools** (MCP): checking a page in Firefox (Gecko) — layout, console, network, screenshots.
- **playwright-webkit** (MCP): checking a page in WebKit, the engine behind Safari and every iOS browser. Use for Safari-specific rendering and for iPhone/iPad viewport emulation.

# Devices

- **iOS simulator**: `xcodebuild` MCP (XcodeBuildMCP) to boot simulators, build and run apps, take screenshots and tap. For a web page in real iOS Safari, boot a simulator and open the URL in it (`sim-url <url>` in my shell). `xcode` MCP is Apple's bridge to a running Xcode (builds, tests, previews).
- **Android emulator**: the `android-cli` plugin drives the emulator; `chrome-devtools-android` MCP inspects Chrome inside it once I've run `emu` and `adb-link`.
- A dev server on this Mac is reachable from the iOS simulator at `localhost`; from the Android emulator only after `adb-link <port>`.
