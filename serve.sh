#!/usr/bin/env bash
# serve.sh — sert la présentation en local (hors ligne) et l'ouvre dans le navigateur.
# Usage : ./serve.sh [port]   (port par défaut : 61300)
set -euo pipefail
DIR="$(cd "$(dirname "$0")" && pwd)"
PORT="${1:-61300}"
URL="http://127.0.0.1:${PORT}/index.html"
echo "Présentation servie sur ${URL}  (Ctrl-C pour arrêter)"
echo "Touches : S = vue orateur, T = thème clair/sombre, F = plein écran, Échap = vue d'ensemble."
( sleep 1; command -v open >/dev/null 2>&1 && open "$URL" || xdg-open "$URL" >/dev/null 2>&1 || true ) &
exec python3 -m http.server "$PORT" --bind 127.0.0.1 --directory "$DIR"
