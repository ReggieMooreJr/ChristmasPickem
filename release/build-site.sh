#!/usr/bin/env bash
set -euo pipefail
mkdir -p dist
# Only publish intended static assets; exclude private source and test fixtures.
for page in ./*.html; do cp "$page" dist/; done
for dir in css js Images; do
  rsync -a --prune-empty-dirs --include='*/' --include='*.css' --include='*.js' --include='*.png' --include='*.jpg' --include='*.jpeg' --include='*.webp' --include='*.svg' --include='*.gif' --include='*.ico' --exclude='*' "$dir" dist/
done
if [[ -f family.ics ]]; then cp family.ics dist/; fi
if [[ -f source_code/source.pdf ]]; then mkdir -p dist/source_code; cp source_code/source.pdf dist/source_code/; fi
