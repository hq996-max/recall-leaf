@echo off
setlocal
if not defined CODEX_HOME set "CODEX_HOME=%USERPROFILE%\.codex"
set "DEST=%CODEX_HOME%\skills\recall-leaf"
set "SRC=%~dp0recall-leaf"
if not exist "%SRC%\SKILL.md" set "SRC=%~dp0..\recall-leaf"
if not exist "%SRC%\SKILL.md" goto fail
if exist "%DEST%" (
 echo Recall Leaf is already installed. No files were changed.
 goto end
)
"%SystemRoot%\System32\robocopy.exe" "%SRC%" "%DEST%" /E /XJ /R:0 /W:1 /XD __pycache__ /XF *.pyc /NFL /NDL /NJH /NJS
if errorlevel 8 goto fail
echo Recall Leaf installed. Open a new Codex chat and type $recall-leaf
:end
pause
exit /b 0
:fail
echo Could not install. Extract the whole ZIP and copy recall-leaf to your Codex skills folder.
pause
exit /b 1
