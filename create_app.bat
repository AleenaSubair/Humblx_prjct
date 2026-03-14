@echo off
set "PATH=%PATH%;C:\Users\SONU PRAKASH\Downloads\flutter_windows_3.27.1-stable\flutter\bin"
echo Path updated.
flutter --version
echo Creating project...
flutter create --platforms=android,ios --no-pub --force .
echo Done.
