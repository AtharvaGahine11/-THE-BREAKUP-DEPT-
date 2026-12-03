#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
echo "Running Breakup Department test suites from $ROOT_DIR"

npm --prefix "$ROOT_DIR/server" test
