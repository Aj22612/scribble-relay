# Squad Arcade for Windows (desktop app)

A small Electron window around https://squadarcade.net. The games load live from the site, so site updates need no new app build.

## Releasing a new app version (only needed when these files change)
1. Bump `version` in package.json (and VER / VIProductVersion in installer.nsi).
2. Build: Electron win32-x64 zip → rename electron.exe to "Squad Arcade.exe", put these files in resources/app,
   run `node seticon.cjs "build/SquadArcade/Squad Arcade.exe" icon.ico`, then `makensis installer.nsi`.
3. Upload Squad-Arcade-Setup.exe to a new GitHub Release (mark it Latest). /download/windows always points at the latest.
4. Update /app-version.json so installed apps offer the update.
