# Browsers and devices

How Claude Code (and you) check a page in every engine and on simulators.

Every engine and device has an MCP server, shipped as Claude Code plugins in [`plugins/`](../plugins). Browsers
(the `stack` plugin) are on in every session and start only when used; device servers are plugins you
install per project:

```sh
claude plugin install ios@slavarazum --scope local       # xcodebuild + xcode servers, this project only
claude plugin install android@slavarazum --scope local   # chrome-devtools-android, this project only
claude plugin uninstall ios@slavarazum --scope local     # turn it off again
```

| Target | Driven by | Notes |
| --- | --- | --- |
| Chrome | `chrome-devtools` MCP, `agent-browser` CLI | clean profile; Lighthouse and performance traces |
| Your own Chrome | Claude in Chrome extension | your logins and open tabs |
| Firefox | `firefox-devtools` MCP (Mozilla) | temporary profile that trusts the macOS keychain (portless HTTPS) |
| Safari | `safari` MCP — Apple's `safaridriver --mcp` | built into Safari 27+; isolated automation window |
| iOS simulator | `ios` plugin: XcodeBuildMCP, Apple's `xcode` bridge | boot, build, run, screenshot, tap; `xcode` needs Xcode open |
| Android emulator | `android-cli` plugin, `android` plugin | after `emu` + `adb-link` |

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
inspects the page in the emulator's Chrome through the `chrome-devtools-android` MCP server (the `android` plugin).

```sh
emu                  # start the first virtual device in its own window (or: emu <avd>)
adb-link             # this directory's portless app → emulator http://localhost:<its port>, DevTools on :9333
adb-link 3000        # or a plain port
```

Then ask Claude, e.g. "open http://localhost:<port> in Chrome on the emulator and check the layout".
Run `adb-link` again after restarting the emulator — the port mappings don't survive a restart.
