#!/bin/bash

# Start the FastAPI server
echo "Starting Study Planner Backend API..."
echo "Make sure you have:"
echo "1. Installed dependencies: pip install -r requirements.txt"
echo "2. Created .env file with your Firebase and Gemini API keys"
echo "3. Set up Firebase authentication"
echo ""

# Check if .env file exists
if [ ! -f .env ]; then
    echo "❌ .env file not found! Please create one based on .env.example"
    exit 1
fi

# Start the server
echo "🚀 Starting server on http://localhost:8000"
echo "📚 API Documentation: http://localhost:8000/docs"
echo "📖 ReDoc: http://localhost:8000/redoc"
echo ""

uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
