# Study Planner Backend API

A powerful FastAPI-based backend for an AI-powered study planner with Firebase Firestore, Google Gemini AI integration, and comprehensive study management features.

## Features

- **Firebase Authentication** - Secure JWT token verification with Firebase Admin SDK
- **Firestore Database** - Real-time data storage with Firebase Firestore
- **AI-Powered Planning** - Intelligent study plan generation using Google Gemini 1.5 Flash
- **Comprehensive Study Management** - Weekly schedules, daily tasks, milestones, and progress tracking
- **AI Chat Assistant** - Context-aware motivational support and study guidance
- **Async Operations** - Non-blocking API responses for optimal performance
- **Progress Analytics** - Detailed tracking of study streaks, hours, and achievements
- **Testing Endpoints** - Built-in test data generation for development

## Tech Stack

- **FastAPI** - Modern, fast web framework for building APIs
- **Firebase Admin SDK** - Authentication and Firestore database
- **Google Gemini API** - Advanced AI for content generation
- **Uvicorn** - Lightning-fast ASGI server
- **Pydantic** - Data validation using Python type annotations
- **HTTPX** - Async HTTP client for external API calls
- **Python 3.11+** - Latest Python features and performance

## Project Structure

```
backend/
├── app/
│   ├── main.py                    # FastAPI application entry point
│   ├── config.py                  # Environment configuration
│   ├── routers/
│   │   ├── planner.py            # Study plan CRUD & generation
│   │   ├── user.py               # User profile management
│   │   └── chat.py               # AI chat interface
│   ├── services/
│   │   ├── firestore_database.py # Firestore operations
│   │   ├── gemini_service.py     # Gemini AI integration
│   │   └── plan_engine.py        # Study plan generation logic
│   ├── models/
│   │   └── schemas.py            # Pydantic data models
│   └── utils/
│       └── firebase.py           # Firebase auth helpers
├── requirements.txt              # Python dependencies
├── .env.example                  # Environment variables template
├── .env                          # Your configuration (not in git)
├── firebase_sdk.json             # Firebase service account key
├── start.sh                      # Unix startup script
├── start.bat                     # Windows startup script
└── README.md                     # This file
```

## Getting Started

### Prerequisites

- **Python 3.11+** installed
- **Firebase Project** with Firestore enabled
- **Google Gemini API Key** from Google AI Studio
- **pip** package manager

### 1. Installation

```bash
cd backend
pip install -r requirements.txt
```

Or use a virtual environment (recommended):

```bash
python -m venv venv

# Windows
venv\Scripts\activate

# Unix/MacOS
source venv/bin/activate

pip install -r requirements.txt
```

### 2. Firebase Setup

1. **Create Firebase Project**:
   - Go to [Firebase Console](https://console.firebase.google.com)
   - Create new project or use existing one
   
2. **Enable Firestore**:
   - Navigate to Firestore Database
   - Click "Create database"
   - Choose production mode
   - Select your region

3. **Get Service Account Key**:
   - Go to Project Settings > Service Accounts
   - Click "Generate new private key"
   - Save as `firebase_sdk.json` in backend directory

4. **Enable Authentication**:
   - Go to Authentication > Sign-in method
   - Enable Google sign-in provider

### 3. Gemini API Setup

1. Get your API key from [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Save it for the `.env` configuration

### 4. Environment Configuration

Create `.env` file from the example:

```bash
cp .env.example .env
```

Edit `.env` with your credentials:

```env
# Firebase Configuration
FIREBASE_CREDENTIALS_PATH=firebase_sdk.json
FIREBASE_PROJECT_ID=your-project-id

# Gemini API Configuration
GEMINI_API_KEY=your-gemini-api-key-here

# Application Settings
DEBUG=True
```

### 5. Run the Server

**Development mode** (with auto-reload):
```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

**Or use the startup scripts**:
```bash
# Windows
start.bat

# Unix/MacOS
chmod +x start.sh
./start.sh
```

**Production mode**:
```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4
```

The API will be available at:
- **API Base**: http://localhost:8000
- **Interactive Docs**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

## API Endpoints

### Authentication
All protected endpoints require Firebase ID token:
```
Authorization: Bearer <firebase-id-token>
```

### Study Planner Routes (`/api/v1/planner`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/generate-plan` | Generate AI-powered study plan | Yes |
| GET | `/plans` | Get all user's study plans | Yes |
| GET | `/plan/{plan_id}` | Get specific plan details | Yes |
| PUT | `/plan/{plan_id}` | Update plan details | Yes |
| DELETE | `/plan/{plan_id}` | Delete a study plan | Yes |
| GET | `/weekly-assignment` | Get current week's assignments | Yes |
| POST | `/daily-progress` | Update daily task progress | Yes |
| POST | `/milestone/{milestone_id}/complete` | Mark milestone complete | Yes |
| POST | `/sample-data` | Generate sample data (dev only) | Yes |
| GET | `/test` | Test database connection | No |

### User Management Routes (`/api/v1/user`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/profile` | Get user profile and stats | Yes |
| POST | `/profile` | Create/update user profile | Yes |
| POST | `/validate-token` | Validate Firebase token | Yes |
| GET | `/progress` | Get user progress summary | Yes |

### AI Chat Routes (`/api/v1/chat`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/` | Chat with AI assistant | Yes |
| GET | `/history` | Get chat history | Yes |
| POST | `/study-tips` | Get subject-specific tips | Yes |

## Usage Examples

### Generate Study Plan

```python
import httpx

# Get Firebase ID token from frontend
headers = {
    "Authorization": f"Bearer {firebase_id_token}",
    "Content-Type": "application/json"
}

plan_data = {
    "exam_name": "UPSC Civil Services",
    "duration_days": 365,
    "target_score": "Rank < 100",
    "current_level": "Beginner",
    "syllabus": "History, Geography, Polity, Economics",
    "study_hours_per_day": 6,
    "preferred_subjects": ["History", "Geography"]
}

response = httpx.post(
    "http://localhost:8000/api/v1/planner/generate-plan",
    headers=headers,
    json=plan_data
)

plan = response.json()
print(f"Plan created: {plan['id']}")
```

### Chat with AI

```javascript
// JavaScript/React example
const response = await fetch('http://localhost:8000/api/v1/chat', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${idToken}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    message: "How can I improve my study efficiency?",
    context: "Preparing for competitive exam"
  })
});

const data = await response.json();
console.log(data.response);
```

## Database Schema

### Collections

**users**
- `user_id` (string) - Firebase UID
- `email` (string)
- `display_name` (string)
- `created_at` (timestamp)
- `updated_at` (timestamp)

**study_plans**
- `id` (string) - Auto-generated
- `user_id` (string) - Owner's Firebase UID
- `exam_name` (string)
- `duration_days` (int)
- `study_hours_per_day` (int)
- `weekly_schedule` (array) - Weekly breakdown
- `daily_tasks` (map) - Day-by-day tasks
- `milestones` (array) - Key objectives
- `recommendations` (array) - AI suggestions
- `created_at` (timestamp)

**user_progress**
- `user_id` (string)
- `plan_id` (string)
- `streak_days` (int)
- `total_study_hours` (float)
- `completed_tasks` (int)
- `last_activity` (timestamp)

**chat_sessions**
- `user_id` (string)
- `message` (string)
- `response` (string)
- `timestamp` (timestamp)
- `context` (string)

## Configuration

### CORS Settings
Edit `config.py` to add your frontend URLs:

```python
ALLOWED_ORIGINS = [
    "http://localhost:5173",  # Vite dev server
    "http://localhost:3000",  # React dev server
    "https://your-domain.com"  # Production
]
```

### Gemini Model Settings
Adjust in `gemini_service.py`:

```python
"generationConfig": {
    "temperature": 0.7,      # Creativity (0-1)
    "topK": 40,             # Token sampling
    "topP": 0.95,           # Nucleus sampling
    "maxOutputTokens": 2048  # Response length
}
```

## Development & Testing

### Test Database Connection

```bash
curl http://localhost:8000/api/v1/planner/test
```

### Generate Sample Data

```bash
curl -X POST http://localhost:8000/api/v1/planner/sample-data \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### View API Documentation

Open http://localhost:8000/docs for interactive Swagger UI

### Run with Debug Logging

```bash
DEBUG=True uvicorn app.main:app --reload --log-level debug
```

## Deployment

### Docker Deployment

Create `Dockerfile`:

```dockerfile
FROM python:3.11-slim

WORKDIR /app

# Install dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application
COPY app/ ./app/
COPY firebase_sdk.json .
COPY .env .

EXPOSE 8000

# Run with production settings
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "4"]
```

Build and run:
```bash
docker build -t study-planner-api .
docker run -p 8000:8000 study-planner-api
```

### Environment Variables for Production

```env
DEBUG=False
FIREBASE_CREDENTIALS_PATH=/path/to/firebase_sdk.json
FIREBASE_PROJECT_ID=your-prod-project-id
GEMINI_API_KEY=your-prod-api-key
```

### Security Checklist

- Never commit `.env` or `firebase_sdk.json`
- Use environment variables for secrets
- Enable HTTPS in production
- Implement rate limiting
- Set up monitoring and logging
- Regular security updates
- Validate all inputs with Pydantic

## Troubleshooting

### Firestore Index Errors

If you see index errors, click the provided link in the error message to create the required index in Firebase Console.

### Gemini API 404 Error

Ensure you're using the correct model name:
```python
GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash-latest:generateContent"
```

### Firebase Authentication Fails

- Verify `firebase_sdk.json` is in the correct location
- Check Firebase project ID matches in `.env`
- Ensure service account has correct permissions

### Port Already in Use

```bash
# Windows - Kill process on port 8000
netstat -ano | findstr :8000
taskkill /PID <PID> /F

# Unix/MacOS
lsof -ti:8000 | xargs kill -9

# Or use different port
uvicorn app.main:app --port 8001
```

## Performance Tips

1. **Use connection pooling** for Firestore
2. **Cache frequently accessed data** (Redis recommended)
3. **Implement request rate limiting**
4. **Use async operations** everywhere possible
5. **Monitor Gemini API usage** and costs
6. **Optimize Firestore queries** with proper indexes

## Contributing

1. Follow PEP 8 style guidelines
2. Add type hints to all functions
3. Write docstrings for public APIs
4. Test all endpoints before committing
5. Update README for new features
6. Keep dependencies up to date

## License

Part of the AI Study Planner application suite.

## Related

- **Frontend**: See `frontend/README.md` for React app documentation
- **Firebase Console**: https://console.firebase.google.com
- **Google AI Studio**: https://makersuite.google.com
- **FastAPI Docs**: https://fastapi.tiangolo.com
