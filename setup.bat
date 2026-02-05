@echo off
echo ========================================
echo CV Generator - Setup and Run
echo ========================================
echo.

echo Step 1: Installing Backend Dependencies...
cd backend
call npm install
if %errorlevel% neq 0 (
    echo Error: Backend installation failed
    pause
    exit /b 1
)
echo Backend dependencies installed!
echo.

echo Step 2: Installing Frontend Dependencies...
cd ..\frontend
call npm install
if %errorlevel% neq 0 (
    echo Error: Frontend installation failed
    pause
    exit /b 1
)
echo Frontend dependencies installed!
echo.

echo ========================================
echo Setup Complete!
echo ========================================
echo.
echo To run the application:
echo 1. Start XAMPP MySQL
echo 2. Run backend: cd backend ^&^& npm start
echo 3. Run frontend: cd frontend ^&^& ng serve
echo 4. Open: http://localhost:4200
echo.
pause