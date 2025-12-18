import os
from dotenv import load_dotenv

load_dotenv()

class Settings:
    # Firebase
    FIREBASE_CREDENTIALS_PATH = os.getenv("FIREBASE_CREDENTIALS_PATH", "")
    FIREBASE_PROJECT_ID = os.getenv("FIREBASE_PROJECT_ID", "")
    
    # Gemini API
    GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
    GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash-latest:generateContent"
    
    # App settings
    APP_NAME = "Study Planner API"
    DEBUG = os.getenv("DEBUG", "False").lower() == "true"
    
    # CORS
    ALLOWED_ORIGINS = [
        "http://localhost:3000",  # React development server
        "http://localhost:5173",  # Vite development server (default)
        "http://localhost:5174",  # Vite development server (fallback 1)
        "http://localhost:5175",  # Vite development server (fallback 2)
        "http://localhost:5176",  # Vite development server (fallback 3)
        "http://localhost:5177",  # Vite development server (fallback 4)
        "http://localhost:5178",  # Vite development server (fallback 5)
        "https://your-frontend-domain.com"  # Production frontend
    ]

settings = Settings()
