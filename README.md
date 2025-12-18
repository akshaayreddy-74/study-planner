# 📚 AI-Powered Study Planner - Complete Learning Assistant

A comprehensive full-stack web application that revolutionizes the way students approach their studies. Using cutting-edge AI technology, Firebase authentication, and a modern React interface, this application provides personalized study planning, progress tracking, and intelligent guidance to help students achieve their academic goals.

## 🌟 Key Features

### 🤖 AI-Powered Features
- **Intelligent Study Plans** - Generate comprehensive, personalized study schedules using Google Gemini AI
- **Smart Chat Assistant** - Get contextual study tips, motivation, and subject-specific guidance
- **Adaptive Recommendations** - AI learns from your progress and adjusts suggestions accordingly
- **Natural Language Interface** - Chat with the AI in natural language for intuitive help

### 📊 Progress & Analytics
- **Study Streak Tracking** - Maintain motivation with consecutive day counters
- **Comprehensive Progress Monitoring** - Track hours studied, tasks completed, and learning milestones
- **Visual Progress Indicators** - Beautiful charts and progress bars to visualize your journey
- **Performance Analytics** - Understand your study patterns and optimize your learning

### 🔐 Security & Authentication
- **Firebase Authentication** - Secure login with email/password and Google Sign-In
- **Protected Routes** - Secure access to personal study data
- **Token-based Security** - Modern JWT authentication with automatic refresh
- **Privacy-First Design** - Your study data is secure and private

### 🎨 Modern User Experience
- **Responsive Design** - Perfect experience on desktop, tablet, and mobile devices
- **Intuitive Interface** - Clean, modern design with easy navigation
- **Real-time Updates** - Instant feedback and synchronization across devices
- **Accessibility** - WCAG-compliant design for all users

## 🏗️ Technical Architecture

### Backend Stack (FastAPI)
- **FastAPI** - High-performance, modern Python web framework
- **Firebase Admin SDK** - Server-side authentication and user management
- **Google Gemini API** - Advanced AI integration for content generation
- **Pydantic** - Data validation and serialization
- **Async/Await** - Non-blocking operations for optimal performance
- **Comprehensive API Documentation** - Auto-generated OpenAPI/Swagger docs

### Frontend Stack (React + Vite)
- **React 19** - Latest React with modern hooks and concurrent features
- **Vite** - Lightning-fast build tool with hot module replacement
- **Tailwind CSS** - Utility-first CSS framework for rapid development
- **React Router** - Declarative routing for single-page application
- **Firebase SDK** - Client-side authentication and real-time features
- **Heroicons** - Beautiful, consistent icon library

### Data Management
- **In-Memory Database** - Fast development and testing (easily replaceable with PostgreSQL/MongoDB)
- **Real-time Synchronization** - Instant updates across all components
- **Data Persistence** - Study plans and progress maintained across sessions
- **Backup & Recovery** - Robust data management strategies

## 📁 Project Structure

```
StudyPlanner/
├── backend/                    # FastAPI backend application
│   ├── app/
│   │   ├── main.py            # Application entry point and configuration
│   │   ├── config.py          # Environment and configuration management
│   │   ├── routers/           # API route handlers
│   │   │   ├── planner.py     # Study plan management endpoints
│   │   │   ├── user.py        # User management and profile endpoints
│   │   │   └── chat.py        # AI chat and assistance endpoints
│   │   ├── services/          # Business logic and external integrations
│   │   │   ├── gemini_service.py   # Google Gemini AI integration
│   │   │   ├── plan_engine.py      # Study plan generation engine
│   │   │   └── database.py         # Data persistence layer
│   │   ├── models/            # Data models and schemas
│   │   │   └── schemas.py     # Pydantic validation schemas
│   │   └── utils/             # Helper functions and utilities
│   │       └── firebase.py    # Firebase authentication helpers
│   ├── requirements.txt       # Python dependencies
│   ├── .env                  # Environment variables (create from .env.example)
│   ├── .env.example          # Environment variables template
│   ├── firebase_sdk.json     # Firebase service account credentials
│   ├── start.sh              # Unix startup script
│   ├── start.bat             # Windows startup script
│   └── README.md             # Backend-specific documentation
│
├── frontend/                  # React frontend application
│   ├── src/
│   │   ├── components/        # Reusable React components
│   │   │   ├── Layout.jsx     # Main application layout
│   │   │   └── ProtectedRoute.jsx  # Authentication guard component
│   │   ├── pages/            # Main page components
│   │   │   ├── Dashboard.jsx      # Main dashboard with overview
│   │   │   ├── Plans.jsx          # Study plans management
│   │   │   ├── CreatePlan.jsx     # Study plan creation form
│   │   │   ├── Progress.jsx       # Progress tracking interface
│   │   │   ├── Chat.jsx           # AI chat assistant
│   │   │   ├── Login.jsx          # User authentication
│   │   │   └── SignUp.jsx         # User registration
│   │   ├── contexts/         # React context providers
│   │   │   └── AuthContext.jsx    # Authentication state management
│   │   ├── services/         # API communication layer
│   │   │   └── api.js             # Backend API client
│   │   ├── firebase.js       # Firebase client configuration
│   │   ├── App.jsx          # Main application component
│   │   └── index.css        # Global styles and Tailwind configuration
│   ├── public/              # Static assets
│   ├── package.json         # Dependencies and build scripts
│   ├── tailwind.config.js   # Tailwind CSS configuration
│   ├── postcss.config.js    # PostCSS configuration
│   ├── vite.config.js       # Vite build configuration
│   ├── .env                 # Environment variables (create from template)
│   └── index.html           # HTML template
│
├── USER_MANUAL.md           # Comprehensive user guide
├── TECHNICAL_OVERVIEW.md    # Technical documentation
└── README.md               # This file - project overview
```

## 🚀 Quick Start Guide

### Prerequisites
- **Python 3.11+** for the backend
- **Node.js 18+** for the frontend  
- **Firebase Project** with Authentication enabled
- **Google Cloud Project** with Gemini API access

### 1. Clone the Repository
```bash
git clone <your-repository-url>
cd StudyPlanner
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install Python dependencies
pip install -r requirements.txt

# Copy environment template and configure
cp .env.example .env
# Edit .env with your Firebase and Gemini API credentials

# Add your Firebase service account JSON file as firebase_sdk.json

# Start the backend server
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

**Backend will be available at:** `http://localhost:8000`
**API Documentation:** `http://localhost:8000/docs`

### 3. Frontend Setup

```bash
# Navigate to frontend directory (in a new terminal)
cd frontend

# Install Node.js dependencies
npm install

# Copy environment template and configure
cp .env.example .env
# Edit .env with your Firebase configuration

# Start the development server
npm run dev
```

**Frontend will be available at:** `http://localhost:5173` (or next available port)

### 4. Initial Configuration

1. **Firebase Setup:**
   - Create a Firebase project at https://console.firebase.google.com
   - Enable Authentication with Email/Password and Google providers
   - Generate a service account key for the backend
   - Get Firebase config for the frontend

2. **Gemini API Setup:**
   - Visit https://makersuite.google.com/app/apikey
   - Generate an API key for Gemini
   - Add it to your backend .env file

3. **Test the Application:**
   - Register a new account or sign in
   - Click "Generate Sample Data" to populate with demo content
   - Explore all features: dashboard, plans, progress, and chat

## 📖 Usage Examples

### Creating Your First Study Plan

1. **Navigate to Plans** → **Create New Plan**
2. **Fill in Details:**
   ```
   Exam Name: "Python Programming Certification"
   Duration: 30 days
   Daily Hours: 3
   Target Score: 90%
   Current Level: Beginner
   Syllabus: "Basic syntax, data structures, OOP, web development"
   ```
3. **Click "Generate Plan"** - AI creates a personalized 30-day study schedule
4. **Review and Start** - Begin following your AI-generated plan

### Using the AI Chat Assistant

**Example Conversations:**
```
You: "I'm struggling with understanding recursion in programming"

AI: "Recursion can be tricky at first! Let me help you understand it step by step:

1. Think of recursion like a Russian doll - each doll contains a smaller version
2. A recursive function calls itself with a simpler version of the problem
3. It needs a 'base case' to stop the recursion

Would you like me to walk through a simple example like calculating factorial?"
```

```
You: "How can I stay motivated while studying for long hours?"

AI: "Great question! Here are proven strategies for maintaining motivation:

• Break study sessions into 25-minute focused blocks (Pomodoro Technique)
• Set small, achievable daily goals rather than overwhelming weekly targets
• Reward yourself after completing each study session
• Track your progress visually - seeing improvement is incredibly motivating
• Study with others or find an accountability partner

What type of material are you studying? I can suggest more specific techniques!"
```

### Tracking Your Progress

1. **Daily Check-ins:**
   - Log hours studied
   - Mark completed tasks
   - Rate your mood and energy
   - Add notes about what worked well

2. **Monitor Statistics:**
   - Study streak (consecutive days)
   - Total hours logged
   - Task completion rate
   - Weekly progress toward goals

## 🎯 Key Features in Detail

### 🤖 AI-Powered Study Planning
- **Intelligent Scheduling:** AI analyzes your timeline, daily availability, and learning objectives
- **Subject Prioritization:** Balances different topics based on difficulty and importance
- **Adaptive Timelines:** Plans adjust based on your progress and performance
- **Multiple Learning Styles:** Accommodates visual, auditory, and kinesthetic learning preferences

### 📊 Comprehensive Progress Tracking
- **Study Streaks:** Gamified consistency tracking to build lasting habits
- **Performance Analytics:** Detailed insights into your learning patterns
- **Goal Achievement:** Track progress toward specific scores and milestones
- **Time Management:** Understand how you allocate study time across subjects

### 💬 Intelligent Chat Assistant
- **Contextual Understanding:** Remembers your study plans and previous conversations
- **Subject Expertise:** Provides specific guidance for different academic fields
- **Motivational Support:** Offers encouragement and strategies for overcoming challenges
- **Study Strategies:** Suggests proven techniques like spaced repetition and active recall

### 🔒 Security & Privacy
- **End-to-End Security:** Firebase authentication with enterprise-grade security
- **Data Protection:** Your personal study data is encrypted and secure
- **Privacy First:** No sharing of personal information with third parties
- **GDPR Compliant:** Full control over your data with export and deletion options

## 🛠️ API Documentation

### Authentication Endpoints
- `POST /api/v1/user/validate-token` - Validate Firebase authentication token
- `GET /api/v1/user/profile` - Retrieve user profile information

### Study Plan Management
- `POST /api/v1/planner/generate-plan` - Create AI-generated study plan
- `GET /api/v1/planner/plans` - List all user study plans
- `GET /api/v1/planner/plan/{plan_id}` - Get specific study plan details
- `DELETE /api/v1/planner/plan/{plan_id}` - Delete a study plan

### Progress Tracking
- `GET /api/v1/planner/progress` - Get comprehensive progress statistics
- `POST /api/v1/planner/daily-progress` - Update daily study progress
- `GET /api/v1/planner/weekly-assignment` - Get current week's assignments

### AI Chat System
- `POST /api/v1/chat` - Send message to AI assistant
- `POST /api/v1/chat/study-tips` - Get subject-specific study recommendations
- `GET /api/v1/chat/history` - Retrieve conversation history

**Full API Documentation:** Available at `http://localhost:8000/docs` when running the backend

## 🧪 Development & Testing

### Running Tests
```bash
# Backend tests
cd backend
pytest tests/

# Frontend tests  
cd frontend
npm test
```

### Development Mode
- **Hot Reload:** Both frontend and backend support hot reloading
- **Debug Mode:** Detailed logging and error reporting in development
- **Sample Data:** Generate test data with the "Generate Sample Data" button

### Code Quality
- **Backend:** FastAPI with automatic OpenAPI documentation
- **Frontend:** ESLint and Prettier for consistent code formatting
- **Type Safety:** Pydantic schemas for backend data validation

## 📚 Documentation

### For Users
- **[User Manual](USER_MANUAL.md)** - Comprehensive guide for end users
- **In-App Help** - Contextual help and tooltips throughout the application
- **AI Assistant** - Ask the AI for help with any study-related questions

### For Developers  
- **[Technical Overview](TECHNICAL_OVERVIEW.md)** - Detailed technical documentation
- **API Documentation** - Auto-generated OpenAPI/Swagger documentation
- **Code Comments** - Inline documentation for all major functions

## 🤝 Contributing

We welcome contributions! Here's how you can help:

### Getting Started
1. **Fork the repository** and create a feature branch
2. **Set up the development environment** following the Quick Start guide
3. **Make your changes** with appropriate tests
4. **Submit a pull request** with a clear description

### Areas for Contribution
- **New AI Features:** Enhanced study plan generation, progress analysis
- **UI/UX Improvements:** Better mobile experience, accessibility features  
- **Integrations:** Calendar sync, LMS integration, mobile apps
- **Performance:** Database optimization, caching strategies
- **Testing:** Unit tests, integration tests, E2E testing

### Development Guidelines
- **Code Style:** Follow existing conventions and linting rules
- **Documentation:** Update relevant documentation for new features
- **Testing:** Include tests for new functionality
- **Security:** Follow security best practices for authentication and data handling

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support & Help

### Getting Help
- **User Questions:** Use the AI chat assistant within the application
- **Technical Issues:** Check the troubleshooting section in the User Manual
- **Bug Reports:** Create an issue on GitHub with detailed reproduction steps
- **Feature Requests:** Submit enhancement ideas through GitHub issues

### Community
- **GitHub Discussions:** Share ideas and ask questions
- **Documentation:** Comprehensive guides for users and developers
- **Examples:** Sample configurations and use cases

## 🙏 Acknowledgments

### Technologies Used
- **Google Gemini AI** - Powering intelligent study plan generation
- **Firebase** - Providing robust authentication and hosting
- **FastAPI** - Enabling high-performance backend development
- **React & Vite** - Creating a modern, fast frontend experience
- **Tailwind CSS** - Delivering beautiful, responsive design

### Inspiration
This project was inspired by the need for personalized, AI-driven educational tools that adapt to individual learning styles and goals. Special thanks to the open-source community for providing the tools and frameworks that make modern web development possible.

---

**Ready to revolutionize your study habits? Get started today and experience the power of AI-driven learning!** 🚀📚

For detailed usage instructions, see the [User Manual](USER_MANUAL.md).
For technical implementation details, see the [Technical Overview](TECHNICAL_OVERVIEW.md).

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- Python 3.11+
- Firebase Project
- Google AI Studio API Key

### 1. Clone & Setup

```bash
git clone <repository-url>
cd StudyPlanner
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
pip install -r requirements.txt

# Configure environment variables
cp .env.example .env
# Edit .env with your Firebase and Gemini API credentials

# Start the backend server
python main.py
```

The backend will be running at `http://localhost:8000`

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Configure environment variables
# Edit .env with your Firebase configuration

# Start the development server
npm run dev
```

The frontend will be running at `http://localhost:5173`

### 4. Firebase Configuration

1. Create a Firebase project at [Firebase Console](https://console.firebase.google.com)
2. Enable Authentication with Email/Password and Google providers
3. Generate a service account key for the backend
4. Get your web app configuration for the frontend

### 5. Gemini API Setup

1. Get your API key from [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Add it to your backend `.env` file

## 🔧 Development

### Backend Development

```bash
cd backend

# Start with auto-reload
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# View API documentation
# http://localhost:8000/docs
```

### Frontend Development

```bash
cd frontend

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## 📚 API Documentation

### Authentication
All protected endpoints require a Firebase ID token:
```
Authorization: Bearer <firebase-id-token>
```

### Main Endpoints

- **POST** `/api/v1/planner/generate-plan` - Generate study plan
- **GET** `/api/v1/planner/weekly-assignment` - Get weekly tasks
- **POST** `/api/v1/planner/daily-progress` - Update progress
- **POST** `/api/v1/chat` - Chat with AI assistant
- **GET** `/api/v1/user/profile` - Get user profile

Full API documentation available at `http://localhost:8000/docs`

## 🎨 Key Features Implemented

### 🔐 Authentication System
- Email/password and Google OAuth authentication
- Protected routes with automatic redirection
- Persistent login state across sessions

### 🤖 AI-Powered Planning
- Gemini AI integration for intelligent study plan generation
- Customizable parameters (duration, difficulty, subjects)
- Structured output parsing for actionable plans

### 📊 Progress Tracking
- Daily task completion tracking
- Study streak maintenance
- Progress visualization and analytics

### 💬 AI Chat Assistant
- Context-aware conversations
- Study tips and motivation
- Subject-specific guidance

### 🎨 Modern UI/UX
- Responsive design for all screen sizes
- Dark mode support (configurable)
- Smooth animations and transitions
- Accessible design patterns

## 🔄 Workflow

1. **User Registration/Login** - Secure authentication via Firebase
2. **Create Study Plan** - AI generates personalized plan based on user input
3. **Daily Study** - Follow structured daily tasks and track progress
4. **Get Help** - Chat with AI for tips, motivation, and guidance
5. **Monitor Progress** - View analytics, maintain streaks, achieve goals

## 🧪 Testing

### Backend Testing
```bash
cd backend
# Add your test commands here
pytest
```

### Frontend Testing
```bash
cd frontend
# Add your test commands here
npm test
```

## 🚀 Deployment

### Backend Deployment
- Deploy to platforms like Railway, Render, or Google Cloud Run
- Set environment variables in your deployment platform
- Ensure Firebase service account is properly configured

### Frontend Deployment
- Deploy to Vercel, Netlify, or similar platforms
- Configure environment variables for production
- Update CORS settings in backend for production domain

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Google Gemini AI for intelligent content generation
- Firebase for authentication and real-time features
- Tailwind CSS for beautiful UI components
- FastAPI for modern Python web framework
- React and Vite for excellent developer experience

---

**Happy Studying! 📚✨**

## 🛠️ Troubleshooting Common Issues

### CORS Errors (Cross-Origin Resource Sharing)

**Error Message:**
```
Access to fetch at 'http://localhost:8000/api/v1/...' from origin 'http://localhost:5176' has been blocked by CORS policy
```

**Solution:**
1. **Check Frontend Port:** Note which port your frontend is running on (e.g., 5173, 5174, 5176)
2. **Update Backend CORS Settings:**
   ```python
   # In backend/app/config.py
   ALLOWED_ORIGINS = [
       "http://localhost:3000",   # React default
       "http://localhost:5173",   # Vite default
       "http://localhost:5174",   # Vite fallback 1
       "http://localhost:5175",   # Vite fallback 2
       "http://localhost:5176",   # Vite fallback 3
       "http://localhost:5177",   # Add more as needed
   ]
   ```
3. **Restart Backend Server:** The server should auto-reload, but manually restart if needed
4. **Clear Browser Cache:** Hard refresh (Ctrl+F5) or open in incognito mode

### Firebase Authentication Issues

**Error: "Firebase not configured correctly"**

**Solutions:**
1. **Check Firebase Configuration:**
   ```bash
   # Backend - verify .env file has:
   FIREBASE_CREDENTIALS_PATH=./firebase_sdk.json
   FIREBASE_PROJECT_ID=your-project-id
   
   # Frontend - verify .env file has:
   VITE_FIREBASE_API_KEY=your-api-key
   VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
   # ... other Firebase config
   ```

2. **Verify Firebase Service Account:**
   - Ensure `firebase_sdk.json` exists in backend root
   - Check file permissions and content validity
   - Download fresh service account key if needed

3. **Enable Authentication Methods:**
   - Go to Firebase Console → Authentication → Sign-in method
   - Enable Email/Password and Google (if desired)

### AI Chat Not Working

**Error: "Failed to generate chat response"**

**Solutions:**
1. **Check Gemini API Key:**
   ```bash
   # In backend/.env
   GEMINI_API_KEY=your-actual-api-key-here
   ```

2. **Verify API Key Permissions:**
   - Ensure key is active at [Google AI Studio](https://makersuite.google.com/app/apikey)
   - Check if there are usage quotas or restrictions

3. **Test API Connection:**
   ```bash
   # Test backend health
   curl http://localhost:8000/health
   
   # Test API docs
   # Visit: http://localhost:8000/docs
   ```

### Study Plan Generation Fails

**Error: "Failed to generate study plan"**

**Solutions:**
1. **Check Required Fields:** Ensure all required form fields are filled
2. **Verify AI Service:** Check Gemini API key and connectivity
3. **Try Sample Data:** Use "Generate Sample Data" button to test functionality
4. **Check Browser Console:** Look for JavaScript errors in developer tools

### Progress Data Not Saving

**Error: "Failed to update progress"**

**Solutions:**
1. **Check Authentication:** Ensure user is properly logged in
2. **Verify Backend Connection:** Check if backend server is running
3. **Clear Browser Storage:**
   ```javascript
   // In browser console
   localStorage.clear();
   sessionStorage.clear();
   ```
4. **Try Different Browser:** Test in incognito/private mode

### Development Server Issues

**Frontend Won't Start:**
```bash
# Clear node modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Try different port
npm run dev -- --port 5177
```

**Backend Won't Start:**
```bash
# Check Python version
python --version  # Should be 3.11+

# Reinstall dependencies
pip install -r requirements.txt

# Check for port conflicts
netstat -ano | findstr :8000  # Windows
lsof -i :8000                 # macOS/Linux
```

### Database/Data Issues

**No Data Showing:**
1. **Generate Sample Data:** Click the "Generate Sample Data" button on dashboard
2. **Check User Authentication:** Ensure you're logged in properly
3. **Verify API Responses:** Check browser developer tools → Network tab

**Data Not Persisting:**
- Current implementation uses in-memory storage
- Data resets when backend server restarts
- For production, replace with PostgreSQL/MongoDB

### Browser Compatibility

**Recommended Browsers:**
- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+

**If Issues Persist:**
1. **Clear All Browser Data:** Cookies, cache, local storage
2. **Disable Browser Extensions:** Test in incognito mode
3. **Update Browser:** Ensure you're using a recent version

### Network/Connectivity Issues

**"Failed to fetch" Errors:**
1. **Check Server Status:**
   ```bash
   # Backend health check
   curl http://localhost:8000/health
   
   # Should return: {"status": "healthy", "service": "Study Planner API"}
   ```

2. **Verify Ports:**
   - Backend: http://localhost:8000
   - Frontend: http://localhost:5176 (or your assigned port)

3. **Check Firewall/Antivirus:** Ensure they're not blocking local connections

### Quick Diagnostic Commands

```bash
# Check if servers are running
netstat -ano | findstr :8000   # Backend (Windows)
netstat -ano | findstr :5176   # Frontend (Windows)

# macOS/Linux
lsof -i :8000  # Backend
lsof -i :5176  # Frontend

# Test API directly
curl -X GET "http://localhost:8000/health"

# Check frontend build
cd frontend && npm run build
```

### Getting Additional Help

1. **Check Browser Console:** Open Developer Tools → Console for detailed error messages
2. **Check Network Tab:** Developer Tools → Network to see failed API calls
3. **Review Server Logs:** Check terminal output for backend errors
4. **Use API Documentation:** Visit http://localhost:8000/docs for interactive API testing

If problems persist, please check the [GitHub Issues](https://github.com/your-repo/issues) or create a new issue with:
- Error messages from browser console
- Backend terminal output
- Steps to reproduce the issue
- Browser and OS information

---
