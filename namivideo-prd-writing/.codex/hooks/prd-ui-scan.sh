#!/usr/bin/env bash
set -u

FILE="${1:-}"
[ -z "$FILE" ] && exit 0

SCRIPT_DIR="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"
node "$SCRIPT_DIR/run-hook.js" prd-ui-scan "$FILE"
