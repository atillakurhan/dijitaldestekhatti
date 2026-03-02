@echo off
echo Building frontend...
call npm run build
if %errorlevel% neq 0 (
  echo Frontend build failed.
  pause
  exit /b 1
)
echo Frontend OK. Output: dist\
echo.

echo Building backend (install dependencies)...
cd server
call npm install
if %errorlevel% neq 0 (
  echo Backend install failed.
  cd ..
  pause
  exit /b 1
)
cd ..
echo Backend OK. Run: cd server ^&^& npm start
echo.
echo Build completed. Frontend: dist\  Backend: server\
pause
