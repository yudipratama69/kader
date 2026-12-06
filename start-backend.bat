@echo off
cd /d "%~dp0backend"
set "PHP84=%LOCALAPPDATA%\Microsoft\WinGet\Packages\PHP.PHP.8.4_Microsoft.Winget.Source_8wekyb3d8bbwe\php.exe"
if exist "%PHP84%" (
    set "PHP_BIN=%PHP84%"
) else (
    set "PHP_BIN=C:\laragon\bin\php\php-8.1.10-Win32-vs16-x64\php.exe"
)
echo Menjalankan Laravel Backend SAPA KELUARGA di http://localhost:8000 ...
"%PHP_BIN%" artisan serve --host=localhost --port=8000
