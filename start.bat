@echo off
rem Opens loading-sim in Edge kiosk full screen: no address bar, no "press Esc" hint. Alt+F4 closes it.
rem Usage: start.bat [scene] [slow^|mid^|fast] [en^|zh]    (all optional, any order)
rem   start.bat                  scene menu
rem   start.bat winupdate        Windows Update straight away
rem   start.bat npm slow en      npm install, slow, in English
setlocal
set "SCENE="
set "Q="
for %%a in (%*) do call :arg %%a
set "PAGE=%~dp0index.html"
set "URL=file:///%PAGE:\=/%#%SCENE%%Q%"
set "EDGE=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
if not exist "%EDGE%" set "EDGE=%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
rem Separate profile so kiosk works even when Edge is already open
start "" "%EDGE%" --kiosk "%URL%" --edge-kiosk-type=fullscreen --user-data-dir="%LOCALAPPDATA%\loading-sim-edge" --no-first-run --no-default-browser-check
exit /b

:arg
for %%s in (slow mid fast) do if /i "%~1"=="%%s" (set "Q=%Q%&speed=%%s" & exit /b)
for %%l in (en zh) do if /i "%~1"=="%%l" (set "Q=%Q%&lang=%%l" & exit /b)
set "SCENE=%~1"
exit /b
