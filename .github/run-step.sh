#!/usr/bin/env bash
# Usage: run-step.sh <name> <command...>
# Runs the command; if it fails, reports its last lines as a GitHub annotation.
set -o pipefail
name="$1"; shift
log="$(mktemp)"
"$@" 2>&1 | tee "$log"
status=${PIPESTATUS[0]}
if [ "$status" -ne 0 ]; then
  tail_text="$(tail -n 40 "$log" | sed $'s/\x1b\\[[0-9;]*m//g')"
  tail_text="${tail_text//'%'/%25}"
  tail_text="${tail_text//$'\r'/%0D}"
  tail_text="${tail_text//$'\n'/%0A}"
  echo "::error title=${name} failed (exit ${status})::${tail_text}"
fi
exit "$status"
