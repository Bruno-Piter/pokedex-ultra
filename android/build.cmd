@echo off
rem Builds the APKs with the tools of this computer: build.cmd [assembleRelease]
setlocal
if not defined ANDROID_DEV set ANDROID_DEV=C:\PROJETOS\AndroidDev
set JAVA_HOME=%ANDROID_DEV%\jdk
set ANDROID_HOME=%ANDROID_DEV%\sdk
set GRADLE_USER_HOME=%ANDROID_DEV%\gradle-home
cd /d "%~dp0"
set TASK=%1
if not defined TASK set TASK=assembleRelease
call "%ANDROID_DEV%\gradle-8.11.1\bin\gradle.bat" --offline %TASK%
