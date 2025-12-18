import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import apiService from '../services/api';
import {
  PlusIcon,
  BookOpenIcon,
  ClockIcon,
  ChartBarIcon,
  FireIcon,
  EyeIcon,
} from '@heroicons/react/24/outline';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [userPlans, setUserPlans] = useState([]);
  const [progressData, setProgressData] = useState({
    streak: 0,
    totalHours: 0,
    todayHours: 0,
    weeklyProgress: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Load both plans and progress data
      const [plansResponse, progressResponse] = await Promise.all([
        apiService.getUserPlans(),
        apiService.getUserProgress()
      ]);
      
      if (plansResponse.success) {
        setUserPlans(plansResponse.data || []);
      }
      
      if (progressResponse.success) {
        setProgressData({
          streak: progressResponse.data.streak_days || 0,
          totalHours: progressResponse.data.total_study_hours || 0,
          todayHours: progressResponse.data.average_daily_hours || 0,
          weeklyProgress: Math.min((progressResponse.data.weekly_hours || 0) / 28 * 100, 100)
        });
      }
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      setError('Failed to load dashboard data. Please ensure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const generateSampleData = async () => {
    try {
      setError(null);
      const response = await apiService.makeRequest('/planner/generate-sample-data', {
        method: 'POST'
      });
      
      if (response && response.success) {
        // Reload dashboard data
        await loadDashboardData();
        alert('Sample data generated successfully! 🎉');
      } else {
        alert('Failed to generate sample data: ' + (response?.message || 'Unknown error'));
      }
    } catch (error) {
      console.error('Error generating sample data:', error);
      alert('Failed to generate sample data: ' + error.message);
    }
  };

  const testConnection = async () => {
    try {
      setError(null);
      const response = await apiService.testConnection();
      
      if (response && response.success) {
        const stats = response.data?.stats || {};
        alert(`Connection successful! Stats: ${JSON.stringify(stats, null, 2)}`);
      } else {
        alert('Connection test failed: ' + (response?.message || 'Unknown error'));
      }
    } catch (error) {
      console.error('Error testing connection:', error);
      alert('Connection test failed: ' + error.message);
    }
  };

  const stats = [
    {
      name: 'Active Plans',
      value: userPlans.length,
      icon: BookOpenIcon,
      color: 'bg-blue-500',
    },
    {
      name: 'Study Streak',
      value: `${progressData.streak} days`,
      icon: FireIcon,
      color: 'bg-orange-500',
    },
    {
      name: 'Avg Hours/Day',
      value: progressData.todayHours.toFixed(1),
      icon: ClockIcon,
      color: 'bg-green-500',
    },
    {
      name: 'Weekly Progress',
      value: `${Math.round(progressData.weeklyProgress)}%`,
      icon: ChartBarIcon,
      color: 'bg-purple-500',
    },
  ];

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-24 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Welcome back, {user?.displayName || user?.email?.split('@')[0] || 'Student'}!
        </h1>
        <p className="text-gray-600 mt-2">
          Here's your study progress overview for today.
        </p>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <div className="flex items-center space-x-3">
            <div className="text-red-500">⚠️</div>
            <div>
              <h3 className="text-red-800 font-medium">Connection Error</h3>
              <p className="text-red-600 text-sm mt-1">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat) => (
          <div key={stat.name} className="card">
            <div className="flex items-center">
              <div className={`p-3 rounded-lg ${stat.color}`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">{stat.name}</p>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Study Plans Section */}
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">Study Plans</h2>
            <Link
              to="/plans/create"
              className="btn-primary flex items-center text-sm"
            >
              <PlusIcon className="w-4 h-4 mr-2" />
              New Plan
            </Link>
          </div>

          {userPlans.length === 0 ? (
            <div className="text-center py-8">
              <BookOpenIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No study plans yet
              </h3>
              <p className="text-gray-600 mb-4">
                Create your first study plan to get started with AI-powered learning.
              </p>
              <div className="space-y-3">
                <Link to="/plans/create" className="btn-primary">
                  Create Study Plan
                </Link>
                <br />
                <div className="flex flex-col space-y-2">
                  <button 
                    onClick={generateSampleData}
                    className="btn-secondary text-sm"
                  >
                    🧪 Generate Sample Data (Demo)
                  </button>
                  <button 
                    onClick={testConnection}
                    className="btn-secondary text-sm"
                  >
                    🔗 Test Connection
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {userPlans.slice(0, 3).map((plan) => (
                <div
                  key={plan.plan_id}
                  className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900">{plan.exam_name}</h3>
                      <p className="text-sm text-gray-600">
                        {plan.duration_days || plan.total_duration_days} days • {Math.round((plan.progress || 0) * 100)}% complete
                      </p>
                      {plan.target_score && (
                        <p className="text-xs text-gray-500 mt-1">
                          Target: {plan.target_score}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="w-16 bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-primary-600 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${(plan.progress || 0) * 100}%` }}
                        ></div>
                      </div>
                      <button
                        onClick={() => navigate(`/plans/${plan.plan_id}`)}
                        className="p-2 text-gray-400 hover:text-primary-600 rounded-lg hover:bg-primary-50 transition-colors"
                        title="View plan details"
                      >
                        <EyeIcon className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              {userPlans.length > 3 && (
                <Link
                  to="/plans"
                  className="block text-center text-primary-600 hover:text-primary-700 font-medium py-2"
                >
                  View all plans
                </Link>
              )}
            </div>
          )}
        </div>

        {/* Today's Tasks */}
        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Today's Tasks</h2>
          
          <div className="space-y-4">
            {/* Sample tasks - in a real app, these would come from your API */}
            <div className="flex items-center space-x-3">
              <input
                type="checkbox"
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
              <div className="flex-1">
                <p className="font-medium text-gray-900">Review Chapter 5: Data Structures</p>
                <p className="text-sm text-gray-600">2 hours • High Priority</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <input
                type="checkbox"
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                defaultChecked
              />
              <div className="flex-1 opacity-75">
                <p className="font-medium text-gray-900 line-through">Complete Practice Problems</p>
                <p className="text-sm text-gray-600">1 hour • Medium Priority</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <input
                type="checkbox"
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
              <div className="flex-1">
                <p className="font-medium text-gray-900">Take Mock Test</p>
                <p className="text-sm text-gray-600">1.5 hours • High Priority</p>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-gray-200">
            <Link
              to="/progress"
              className="btn-secondary w-full flex justify-center"
            >
              Update Progress
            </Link>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link
          to="/chat"
          className="card hover:shadow-lg transition-shadow cursor-pointer"
        >
          <div className="text-center">
            <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <h3 className="font-medium text-gray-900 mb-2">AI Study Chat</h3>
            <p className="text-sm text-gray-600">Get instant help and motivation from your AI study assistant</p>
          </div>
        </Link>

        <Link
          to="/progress"
          className="card hover:shadow-lg transition-shadow cursor-pointer"
        >
          <div className="text-center">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-4">
              <ChartBarIcon className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="font-medium text-gray-900 mb-2">Track Progress</h3>
            <p className="text-sm text-gray-600">Monitor your study progress and maintain your streak</p>
          </div>
        </Link>

        <Link
          to="/plans/create"
          className="card hover:shadow-lg transition-shadow cursor-pointer"
        >
          <div className="text-center">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-4">
              <PlusIcon className="w-6 h-6 text-purple-600" />
            </div>
            <h3 className="font-medium text-gray-900 mb-2">Create New Plan</h3>
            <p className="text-sm text-gray-600">Generate a personalized study plan with AI assistance</p>
          </div>
        </Link>
      </div>
    </div>
  );
};

export default Dashboard;
