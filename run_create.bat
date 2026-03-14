@echo off
set "FLUTTER_PATH=C:\Users\SONU PRAKASH\Downloads\flutter_windows_3.27.1-stable\flutter\bin\flutter.bat"
echo Executing: %FLUTTER_PATH% create .
call "%FLUTTER_PATH%" create .
echo Exit code: %errorlevel%
