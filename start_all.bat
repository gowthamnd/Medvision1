@echo off
echo ======================================================================
echo Starting MedVision AI - Brain MRI Analysis
echo ======================================================================
echo 1. Starting Python Flask PyTorch Backend (Port 5000)...
start "MedVision Flask Backend (Port 5000)" cmd /k ".\venv\Scripts\python.exe backend/app.py"

timeout /t 3 /nobreak >nul

echo 2. Starting Express + Vite Web Frontend (Port 3000)...
start "MedVision Web Application (Port 3000)" cmd /k "npm run dev"

echo.
echo Both servers are launching:
echo   - Backend:  http://127.0.0.1:5000 (Two-Stage PyTorch & Grad-CAM)
echo   - Frontend: http://localhost:3000 (Web App & UI)
echo.
echo Press any key to run the 9-scenario validation test suite against http://localhost:3000...
pause
.\venv\Scripts\python.exe backend/test_pipeline.py http://localhost:3000/api/predict
pause
