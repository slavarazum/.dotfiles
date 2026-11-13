# Android SDK — installed by Android Studio's first-run wizard (Brewfile: android-studio)
export ANDROID_HOME="$HOME/Library/Android/sdk"
[[ -d "$ANDROID_HOME" ]] && export PATH="$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH"

# Start an emulator in its own window: `emu [avd]` (defaults to the first AVD)
emu() {
  local avd="${1:-$(emulator -list-avds | head -n 1)}"
  if [[ -z "$avd" ]]; then
    echo "No virtual devices — create one in Android Studio → Device Manager"
    return 1
  fi
  emulator -avd "$avd" > /dev/null 2>&1 &!
  echo "Starting $avd"
}

# Wire the running emulator to this Mac for web testing: `adb-link [port]`
#   emulator localhost:<port> → this Mac's dev server (default 5173, Vite)
#   this Mac's localhost:9333 → emulator Chrome DevTools (chrome-devtools-android MCP)
# Both mappings reset when the emulator restarts, so run it again after a restart.
adb-link() {
  local port="${1:-5173}"
  adb wait-for-device &&
    adb reverse "tcp:$port" "tcp:$port" > /dev/null &&
    adb forward tcp:9333 localabstract:chrome_devtools_remote > /dev/null &&
    echo "emulator localhost:$port → Mac localhost:$port, DevTools on localhost:9333"
}
