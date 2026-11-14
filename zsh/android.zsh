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

# Wire the running emulator to this Mac for web testing: `adb-link [port | portless app name]`
#   emulator localhost:<port> → this Mac's dev server (default: this directory's portless app)
#   this Mac's localhost:9333 → emulator Chrome DevTools (the `android` plugin in Claude Code)
# Both mappings reset when the emulator restarts, so run it again after a restart.
adb-link() {
  local target="${1:-${PWD:t}}" port="$1"
  if [[ "$target" != <-> ]]; then
    # portless serves HTTPS on 443, which the emulator can't use — link the app's own port
    port=$(portless list 2> /dev/null | awk -v app="https://$target." 'index($1, app) == 1 { sub(/.*:/, "", $3); print $3; exit }')
    [[ -z "$port" ]] && { echo "No running portless app \"$target\" — pass a port: adb-link 5173"; return 1; }
  fi
  adb wait-for-device &&
    adb reverse "tcp:$port" "tcp:$port" > /dev/null &&
    adb forward tcp:9333 localabstract:chrome_devtools_remote > /dev/null &&
    echo "emulator http://localhost:$port → Mac localhost:$port, DevTools on localhost:9333"
}
