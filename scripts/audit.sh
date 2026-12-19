#!/bin/sh
set -eu

website_root=$(cd "$(dirname "$0")/.." && pwd)
teamseed_root=$(cd "${WEBSITE_TEAMSEED_CHECKOUT:-$website_root/../teamseed}" && pwd)
TEAMSEED_AUDIT_FIXTURE=fractalsynapse TEAMSEED_WEBSITE_CHECKOUT=$website_root \
  exec sh "$teamseed_root/scripts/audit.sh" phase-4-website "$@"
