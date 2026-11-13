# iOS simulators (Xcode; see the Brewfile's iOS section)

# Boot a simulator and show it: `sim [device name or UDID]`
# Defaults to the newest available iPhone. Reuses a device that's already booted.
sim() {
  local device="$1"
  if [[ -z "$device" ]]; then
    device=$(xcrun simctl list devices available | grep -E '^\s+iPhone' | tail -n 1 | sed -E 's/^ +(.*) \(([0-9A-F-]+)\).*/\2/')
  fi
  if [[ -z "$device" ]]; then
    echo "No simulators — add one in Xcode → Window → Devices and Simulators"
    return 1
  fi
  # Boots if needed and waits until the device has finished starting up
  xcrun simctl bootstatus "$device" -b > /dev/null || return 1
  # The window is optional — agents work with a headless device too
  open -a Simulator 2> /dev/null ||
    echo "Simulator app not found — the device runs headless (sudo xcodebuild -runFirstLaunch installs it)"
  xcrun simctl list devices booted | grep -E '\(Booted\)' | sed -E 's/^ +/Booted: /'
}

# Open a URL in Safari on the booted simulator: `sim-url [url]` (default: Vite on 5173)
# The simulator shares this Mac's network, so localhost works as-is.
sim-url() {
  xcrun simctl openurl booted "${1:-http://localhost:5173}"
}

# Screenshot the booted simulator: `sim-shot [file]`
sim-shot() {
  local file="${1:-$HOME/Desktop/simulator-$(date +%Y%m%d-%H%M%S).png}"
  # Two-screen devices (e.g. iPhone Duo) need a display picked; use the main one
  { xcrun simctl io booted screenshot "$file" 2> /dev/null ||
    xcrun simctl io booted screenshot --display=1 "$file" > /dev/null; } && echo "$file"
}
