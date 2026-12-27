#!/bin/sh
# Builds dist/stembold-<version>.zip, the file uploaded to the Chrome Web Store.
# Same source, same bytes: fixed dates, order and permissions, and no compression,
# so anyone can rebuild it and compare the SHA-256.
set -eu
export LC_ALL=C TZ=UTC

cd "$(dirname "$0")/.."
version=$(sed -n 's/^ *"version": "\(.*\)",$/\1/p' manifest.json)
output="$PWD/dist/stembold-$version.zip"

staging=$(mktemp -d)
trap 'rm -rf "$staging"' EXIT
cp -R manifest.json LICENSE icons popup src "$staging"
cd "$staging"
find . -name '.*' -type f -delete
find . -type f -exec chmod 644 {} +
find . -type f -exec touch -t 202001010000 {} +

mkdir -p "$(dirname "$output")"
rm -f "$output"
find . -type f | sed 's|^\./||' | sort | zip -q -X -0 "$output" -@

cd "$(dirname "$output")"
shasum -a 256 "$(basename "$output")"
