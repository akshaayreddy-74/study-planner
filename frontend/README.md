# Study Planner Frontend

A modern, AI-powered study planner web application built with React, Vite, and Firebase. Create personalized study plans, track progress, and get AI-powered study assistance.

## Features

- **Smart Study Plans** - Generate AI-powered study plans tailored to your exam and timeline
- **Progress Tracking** - Track daily tasks, milestones, and study streaks
- **AI Chat Assistant** - Get personalized study tips and motivational support
- **Secure Authentication** - Firebase authentication with Google sign-in
- **Responsive Design** - Beautiful UI that works on all devices
- **Modern UI** - Built with Tailwind CSS and Heroicons
- **Fast Performance** - Powered by Vite for lightning-fast development and builds

## Tech Stack

- **React 19** - Modern React with hooks and latest features
- **Vite** - Next-generation frontend tooling
- **React Router v7** - Client-side routing
- **Firebase** - Authentication and real-time data
- **Tailwind CSS** - Utility-first CSS framework
- **Heroicons** - Beautiful hand-crafted SVG icons
- **Axios** - HTTP client for API requests

## Project Structure

```
frontend/
├── src/
│   ├── components/         # Reusable UI components
│   │   ├── Navbar.jsx     # Navigation bar with auth
│   │   ├── ProtectedRoute.jsx  # Route protection
│   │   └── Sidebar.jsx    # Dashboard sidebar
│   ├── pages/             # Main application pages
│   │   ├── Home.jsx       # Landing page
│   │   ├── Login.jsx      # Authentication page
│   │   ├── Dashboard.jsx  # User dashboard
│   │   ├── CreatePlan.jsx # Plan creation form
│   │   ├── Plans.jsx      # All plans list
│   │   ├── PlanDetails.jsx # Detailed plan view
│   │   ├── Progress.jsx   # Progress tracking
│   │   └── Chat.jsx       # AI chat interface
│   ├── contexts/
│   │   └── AuthContext.jsx # Firebase auth context
│   ├── services/
│   │   └── api.js         # Backend API service
│   ├── firebase.js        # Firebase configuration
│   ├── App.jsx            # Main app component
│   └── main.jsx           # Application entry point
├── public/                # Static assets
├── index.html             # HTML template
├── vite.config.js         # Vite configuration
├── tailwind.config.js     # Tailwind CSS config
└── package.json           # Dependencies and scripts
```

## Getting Started

### Prerequisites

- **Node.js** 18+ and npm
- **Firebase Project** with Authentication enabled
- **Backend API** running (see backend README)

### 1. Installation

```bash
cd frontend
npm install
```

### 2. Firebase Configuration

Create a Firebase project and enable Authentication:

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Create a new project or use existing one
3. Enable Authentication > Sign-in method > Google
4. Get your Firebase config from Project Settings > General > Your apps

Create `src/firebase.js` with your config:

```javascript
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "your-sender-id",
  appId: "your-app-id"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
```

### 3. Environment Setup

Create `.env` file (optional, for API URL override):

```env
VITE_API_URL=http://localhost:8000
```

### 4. Run Development Server

```bash
npm run dev
```

The app will be available at **http://localhost:5173**

### 5. Build for Production

```bash
npm run build
npm run preview  # Preview production build locally
```

## Application Pages

### Landing Page (/)
- Hero section with app features
- Call-to-action buttons
- Feature highlights

### Dashboard (/dashboard)
- Overview of all study plans
- Recent activity and progress
- Quick access to plans and chat
- Study streak counter

### Create Plan (/create-plan)
- Comprehensive plan creation form
- AI-powered plan generation
- Instant plan preview and navigation

### Plans (/plans)
- List all your study plans
- Filter and search plans
- Quick actions (View, Track Progress, Delete)

### Plan Details (/plans/:id)
- Complete plan breakdown
- Weekly schedule with daily tasks
- Milestones and deadlines
- Study tips and recommendations

### Progress Tracking (/progress/:id)
- Daily task checklist
- Progress visualization
- Study hour tracking
- Milestone completion

### AI Chat (/chat)
- Interactive AI assistant
- Study tips and motivation
- Context-aware responses
- Chat history

## Key Components

### AuthContext
Manages Firebase authentication state across the app:
```javascript
const { user, loading } = useAuth();
```

### ProtectedRoute
Protects routes requiring authentication:
```javascript
<Route path="/dashboard" element={
  <ProtectedRoute>
    <Dashboard />
  </ProtectedRoute>
} />
```

### API Service
Centralized API communication:
```javascript
import api from './services/api';

const plans = await api.getAllPlans();
const newPlan = await api.createPlan(planData);
```

## Available Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run preview  # Preview production build
npm run lint     # Run ESLint
```

## API Integration

The frontend communicates with the backend API using Axios. All API calls automatically include Firebase ID tokens for authentication.

**Backend API Base URL**: `http://localhost:8000/api/v1`

**Key Endpoints**:
- `POST /planner/generate-plan` - Generate new study plan
- `GET /planner/plans` - Get all user plans
- `GET /planner/plan/:id` - Get plan details
- `POST /chat` - Send chat message to AI
- `GET /user/profile` - Get user profile

## Deployment

### Vercel (Recommended)

```bash
npm install -g vercel
vercel --prod
```

### Netlify

```bash
npm run build
# Deploy the dist/ folder to Netlify
```

### Firebase Hosting

```bash
npm install -g firebase-tools
npm run build
firebase init hosting
firebase deploy
```

## Security Notes

- Never commit Firebase config with sensitive keys to public repos
- Use environment variables for API URLs
- Firebase automatically handles token refresh
- All API requests require valid authentication

## Customization

### Tailwind Theme
Modify `tailwind.config.js` to customize colors, fonts, and spacing.

### UI Components
All components use Tailwind CSS classes for easy customization.

### API Endpoints
Update `src/services/api.js` to point to different backend URLs.

## Troubleshooting

**Issue**: Vite port already in use
```bash
# Kill process on port 5173 (Windows)
netstat -ano | findstr :5173
taskkill /PID <PID> /F

# Or use different port
npm run dev -- --port 5174
```

**Issue**: Firebase authentication not working
- Check Firebase config is correct
- Verify Authentication is enabled in Firebase Console
- Check browser console for detailed errors

**Issue**: API calls failing
- Ensure backend is running on port 8000
- Check CORS settings in backend
- Verify Firebase token is being sent

## Contributing

1. Follow React best practices and hooks patterns
2. Use functional components with hooks
3. Keep components small and focused
4. Add PropTypes or TypeScript types
5. Maintain consistent code formatting
6. Test all features before committing

## License

Part of the AI Study Planner application suite.
