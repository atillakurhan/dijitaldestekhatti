@echo off
start "Backend" cmd /k "cd server && npm start"
timeout /t 2 /nobreak >nul
start "Frontend" cmd /k "npm run dev"

