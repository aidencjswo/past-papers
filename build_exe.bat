@echo off
echo ==========================================================
echo  Computer Security Study Program - EXE Builder (Self-Contained)
echo ==========================================================
echo.
echo [1/3] Installing required libraries (pywebview, pyinstaller)...
pip install pywebview pyinstaller
if %errorlevel% neq 0 (
    echo.
    echo [ERROR] Failed to install libraries via pip.
    pause
    exit /b %errorlevel%
)

echo.
echo [2/3] Building self-contained standalone executable file (.exe)...
echo (This will bundle all HTML, CSS, JS, and 300+ images inside the single EXE. Please wait...)
pyinstaller --noconsole --onefile --add-data "index.html;." --add-data "style.css;." --add-data "app.js;." --add-data "questions.js;." --add-data "images;images" --name="SecurityStudyApp" launcher.py
if %errorlevel% neq 0 (
    echo.
    echo [ERROR] PyInstaller build failed.
    pause
    exit /b %errorlevel%
)

echo.
echo [3/3] Organizing build files...
if exist "dist\SecurityStudyApp.exe" (
    move /y "dist\SecurityStudyApp.exe" "."
)

echo.
echo Cleaning temporary build directories...
rd /s /q build
rd /s /q dist
del /q "SecurityStudyApp.spec"

echo.
echo ==========================================================
echo [SUCCESS] Standalone self-contained EXE created successfully!
echo.
echo [SecurityStudyApp.exe] has been created in this folder.
echo This file contains ALL resources (HTML, CSS, JS, and all images).
echo You can move this single EXE anywhere (like your Desktop) and run it!
echo ==========================================================
echo.
pause
