#!/usr/bin/env bash
set -e
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR/backend"

PHP84="/c/Users/Jasamedika/AppData/Local/Microsoft/WinGet/Packages/PHP.PHP.8.4_Microsoft.Winget.Source_8wekyb3d8bbwe/php.exe"
if [ -x "$PHP84" ]; then
    PHP_BIN="$PHP84"
else
    PHP_BIN="php"
fi

echo "Menjalankan Laravel Backend SAPA KELUARGA di http://localhost:8000 dengan $("$PHP_BIN" -r 'echo PHP_VERSION;') ..."
"$PHP_BIN" artisan serve --host=localhost --port=8000
