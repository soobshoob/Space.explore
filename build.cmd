@echo off
cd /d "%~dp0app"
echo Building Space.explore, please wait...
cargo build --release > "%~dp0build.log" 2>&1
if errorlevel 1 (
  echo Build failed. See build.log.
) else (
  if not exist "%~dp0dist" mkdir "%~dp0dist"
  copy /y target\release\SpaceExplore.exe "%~dp0dist\SpaceExplore.exe" >nul
  echo Done: dist\SpaceExplore.exe
)
pause
