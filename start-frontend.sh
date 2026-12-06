#!/usr/bin/env bash
set -e
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR/frontend"

echo "Menjalankan Next.js Frontend SAPA KELUARGA di http://localhost:3000 ..."
npm.cmd run dev
