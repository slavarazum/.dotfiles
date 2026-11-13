# Switch SSH + git signing between 1Password and a hardware key (YubiKey)
#
# Signing overrides go to ~/.gitconfig.local (untracked, included last by
# .gitconfig), so switching never edits the tracked .gitconfig.

YUBI_PUB="$HOME/.ssh/id_ed25519_sk.pub"
GIT_LOCAL="$HOME/.gitconfig.local"

use-1p-key() {
  export SSH_MODE=1p

  # Drop the overrides → back to .gitconfig's 1Password key and op-ssh-sign
  git config --file "$GIT_LOCAL" --unset gpg.ssh.program 2> /dev/null
  git config --file "$GIT_LOCAL" --unset user.signingkey 2> /dev/null

  echo "✅ Mode: 1Password"
  echo "   SSH + signing now use 1Password"
}

use-device-key() {
  export SSH_MODE=yubi

  # Commit signing → YubiKey through the system ssh-keygen
  git config --file "$GIT_LOCAL" gpg.ssh.program ssh-keygen
  git config --file "$GIT_LOCAL" user.signingkey "$YUBI_PUB"

  echo "✅ Mode: Device key (YubiKey)"
  echo "   SSH + signing now use YubiKey"
}

ssh-mode() {
  echo "Current SSH_MODE : ${SSH_MODE:-1p (default)}"
  echo "Signing key      : $(git config --get user.signingkey)"
  echo "gpg.ssh.program  : $(git config --get gpg.ssh.program || echo 'ssh-keygen')"
}
