# iOS simulators (Xcode; see the Brewfile's iOS section). For Claude Code: the `ios` plugin.

# Boot a simulator and show it: `sim [device name or UDID]`
# Default: $SIM_DEVICE, else the newest "iPhone NN Pro". Reuses a booted device.
sim() {
  local device="${1:-$SIM_DEVICE}"
  if [[ -z "$device" ]]; then
    device=$(xcrun simctl list devices available | grep -E '^ +iPhone [0-9]+ Pro \(' | sort -V | tail -n 1 |
      sed -E 's/.*\(([0-9A-F-]{36})\).*/\1/')
  fi
  if [[ -z "$device" ]]; then
    echo "No iPhone simulators — add one in Xcode → Window → Devices and Simulators"
    return 1
  fi
  # Boots if needed and waits until the device has finished starting up
  xcrun simctl bootstatus "$device" -b > /dev/null || return 1
  # Trust portless's local CA so https://<app>.localhost dev URLs load in Safari
  [[ -f "$HOME/.portless/ca.pem" ]] && xcrun simctl keychain "$device" add-root-cert "$HOME/.portless/ca.pem"
  # The window is optional — agents work with a headless device too
  open -a Simulator 2> /dev/null ||
    echo "Simulator app not found — the device runs headless (sudo xcodebuild -runFirstLaunch installs it)"
  xcrun simctl list devices booted | grep -E '\(Booted\)' | sed -E 's/^ +/Booted: /'
}

# Open a dev server in Safari on the booted simulator: `sim-url [url | portless app name]`
# Default: this directory's portless app. The simulator shares this Mac's network.
sim-url() {
  local target="${1:-${PWD:t}}"
  [[ "$target" == *://* ]] || target=$(portless get "$target") || return 1
  xcrun simctl openurl booted "$target" && echo "Opened $target"
}

# Screenshot the booted simulator: `sim-shot [file]`
sim-shot() {
  local file="${1:-$HOME/Desktop/simulator-$(date +%Y%m%d-%H%M%S).png}"
  # Two-screen devices (e.g. iPhone Duo) need a display picked; use the main one
  { xcrun simctl io booted screenshot "$file" 2> /dev/null ||
    xcrun simctl io booted screenshot --display=1 "$file" > /dev/null; } && echo "$file"
}
