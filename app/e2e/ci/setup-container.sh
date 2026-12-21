#!/usr/bin/env bash
# Prepares the official Playwright image (mcr.microsoft.com/playwright, same version
# as @playwright/test) for the screen tests, in CI and when making new saved pictures:
# PyYAML for the dataset check run by the build, and Roboto (the Android font) as the
# only sans-serif font, so screen pictures look the same on every machine.
set -euo pipefail
apt-get update -qq
apt-get install -y -qq --no-install-recommends python3-yaml fonts-roboto > /dev/null
cat > /etc/fonts/local.conf <<'CONF'
<?xml version="1.0"?>
<!DOCTYPE fontconfig SYSTEM "fonts.dtd">
<fontconfig>
  <alias binding="strong"><family>system-ui</family><prefer><family>Roboto</family></prefer></alias>
  <alias binding="strong"><family>sans-serif</family><prefer><family>Roboto</family></prefer></alias>
</fontconfig>
CONF
fc-cache -f > /dev/null
echo "system-ui -> $(fc-match system-ui)"
git config --global --add safe.directory '*'
