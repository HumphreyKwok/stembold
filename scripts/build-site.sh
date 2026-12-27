#!/bin/sh
# Builds the landing page into dist/site, with the extension's own bold rule for the demo.
set -eu
cd "$(dirname "$0")/.."
rm -rf dist/site
mkdir -p dist/site/extension
cp -R site/. dist/site/
cp src/split.js dist/site/extension/
cp icons/icon-48.png icons/icon-128.png dist/site/
