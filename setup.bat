@echo off
echo ========================================
echo Smart Luggage System - Quick Start
echo ========================================
echo.

echo [1/4] Installing backend dependencies...
cd server
call npm install
if errorlevel 1 (
    echo ERROR: Backend installation failed
    pause
    exit /b 1
)

echo.
echo [2/4] Installing frontend dependencies...
cd ..\client
call npm install
if errorlevel 1 (
    echo ERROR: Frontend installation failed
    pause
    exit /b 1
)

echo.
echo [3/4] Checking environment files...
cd ..\server
if not exist .env (
    echo WARNING: server\.env not found
    echo Please copy .env.example to .env and configure
)

cd ..\client
if not exist .env (
    echo WARNING: client\.env not found
    echo Please copy .env.example to .env and configure
)

echo.
echo [4/4] Setup complete!
echo.
echo ========================================
echo Next Steps:
echo ========================================
echo 1. Configure server\.env with Supabase credentials
echo 2. Configure client\.env with API URL
echo 3. Run database\schema.sql in Supabase
echo 4. Start backend: cd server ^&^& npm run dev
echo 5. Start frontend: cd client ^&^& npm run dev
echo.
echo See README.md for detailed instructions
echo ========================================
pause
