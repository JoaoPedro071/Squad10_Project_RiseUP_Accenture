#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")/.."
: "${CODESPACE_NAME:?Execute no terminal do Codespace do projeto}"
domain=${GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN:-app.github.dev}
export DASHBOARD_HOST="$CODESPACE_NAME-8080.$domain" PLAYER_HOST="$CODESPACE_NAME-8081.$domain"
export DASHBOARD_PORT=8080 PLAYER_PORT=8081
export DASHBOARD_SITE=http://:8080 PLAYER_SITE=http://:8081
compose=(docker compose)
if [[ -f backend/.env ]]; then compose+=(--env-file backend/.env); fi
if [[ -f .env ]]; then compose+=(--env-file .env); fi

if (( $# )); then exec "${compose[@]}" "$@"; fi
"${compose[@]}" config --quiet
for service in api dashboard player; do "${compose[@]}" build "$service"; done
"${compose[@]}" up -d
for attempt in {1..60}; do
  if curl -fsS http://localhost:8080/api/health >/dev/null 2>&1; then break; fi
  sleep 2
done
curl --fail --silent --show-error http://localhost:8080/api/health
printf '\nEncaminhe as portas 8080 e 8081 em Ports e selecione Public para compartilhar.\nDashboard: https://%s/login\nPlayer: https://%s/?client=cli-3\n' "$DASHBOARD_HOST" "$PLAYER_HOST"
