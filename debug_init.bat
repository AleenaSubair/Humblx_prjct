@echo off
set LOGFILE="c:\Users\SONU PRAKASH\Desktop\Customer Feedback Management\staff-app\log.txt"
echo CDing to Flutter bin... > %LOGFILE%
cd /d "C:\Users\SONU PRAKASH\Downloads\flutter_windows_3.27.1-stable\flutter\bin" >> %LOGFILE% 2>&1
echo CD error level: %errorlevel% >> %LOGFILE%
echo Running flutter --version... >> %LOGFILE%
call flutter.bat --version >> %LOGFILE% 2>&1
echo Flutter error level: %errorlevel% >> %LOGFILE%
echo Attempting to create project... >> %LOGFILE%
call flutter.bat create --platforms=android,ios --force "c:\Users\SONU PRAKASH\Desktop\Customer Feedback Management\staff-app" >> %LOGFILE% 2>&1
echo Create error level: %errorlevel% >> %LOGFILE%
