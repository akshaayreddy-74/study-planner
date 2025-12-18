@echo off
REM Start the FastAPI server (Windows batch script)

echo Starting Study Planner Backend API...
echo Make sure you have:
echo 1. Installed dependencies: pip install -r requirements.txt
echo 2. Created .env file with your Firebase and Gemini API keys
echo 3. Set up Firebase authentication
echo.

REM Check if .env file exists
if not exist .env (
    echo ❌ .env file not found! Please create one based on .env.example
    pause
    exit /b 1
)

REM Start the server
echo 🚀 Starting server on http://localhost:8000
echo 📚 API Documentation: http://localhost:8000/docs
echo 📖 ReDoc: http://localhost:8000/redoc
echo.

uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
