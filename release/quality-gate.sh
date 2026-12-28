#!/usr/bin/env bash
set -euo pipefail
python -m pip install --upgrade pip
python -m pip install pytest pytest-playwright pytest-html
for requirements in requirements.txt backend/requirements.txt; do
  if [[ -f "$requirements" ]]; then python -m pip install -r "$requirements"; fi
done
python -m playwright install --with-deps chromium
test -f index.html
test -d Images
test -d tests
node --test release/validate.test.mjs
python -m http.server 8000 >/tmp/christmas-site.log 2>&1 &
server=$!
trap 'kill "$server" 2>/dev/null || true' EXIT
curl --retry 10 --retry-connrefused --retry-delay 1 --fail http://localhost:8000/
BASE_URL=http://localhost:8000 pytest tests/ -v --junitxml=prod-results.xml --html=prod-test-report.html --self-contained-html
