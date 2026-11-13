# Browsers and devices

How Claude Code (and you) check a page in every engine and on simulators.

Every engine and device has an MCP server ([`scripts/lib/mcp.ts`](../scripts/lib/mcp.ts)). Browsers are on in every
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

## iOS simulator

```sh
sim                  # boot the newest "iPhone NN Pro" (or: sim "iPhone Air"; or set SIM_DEVICE)
sim-url              # open this directory's portless app in its Safari (or: sim-url <app> / <url>)
sim-shot             # screenshot to the Desktop
```

Inspect the simulator's Safari from Safari on the Mac: Develop ▸ *simulator name*.

## Android emulator

Claude drives the emulator through Google's `android-cli` plugin (screenshots, taps, typing, layout) and
inspects the page in the emulator's Chrome through the `chrome-devtools-android` MCP server (`mcp android`).

```sh
emu                  # start the first virtual device in its own window (or: emu <avd>)
adb-link             # this directory's portless app → emulator http://localhost:<its port>, DevTools on :9333
adb-link 3000        # or a plain port
```

Then ask Claude, e.g. "open http://localhost:<port> in Chrome on the emulator and check the layout".
Run `adb-link` again after restarting the emulator — the port mappings don't survive a restart.
