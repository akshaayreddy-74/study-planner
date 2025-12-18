import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';
import apiService from '../services/api';
import {
  CheckCircleIcon,
  XCircleIcon,
  FireIcon,
  ClockIcon,
  ChartBarIcon,
  CalendarIcon,
  PlusIcon,
  BookOpenIcon,
  AcademicCapIcon,
  ExclamationTriangleIcon,
} from '@heroicons/react/24/outline';

const Progress = () => {
  const { user } = useAuth();
  const [plans, setPlans] = useState([]);
  const [progressData, setProgressData] = useState({
    streak: 0,
    totalHours: 0,
    completedTasks: 0,
    weeklyGoal: 28,
    currentWeekHours: 0,
  });
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [todaysTasks, setTodaysTasks] = useState([]);
  const [studyHours, setStudyHours] = useState('');
  const [notes, setNotes] = useState('');
  const [moodRating, setMoodRating] = useState(3);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Fetch both plans and progress data
      const [plansResponse, progressResponse] = await Promise.all([
        apiService.getUserPlans(),
        apiService.getUserProgress()
      ]);
      
      if (plansResponse.success) {
        const userPlans = plansResponse.data || [];
        setPlans(userPlans);
        
        // Auto-select the first active plan
        const activePlan = userPlans.find(plan => plan.status === 'active') || userPlans[0];
        if (activePlan) {
          setSelectedPlan(activePlan);
          loadTodaysTasks(activePlan);
        }
      }
      
      if (progressResponse.success) {
        const data = progressResponse.data;
        setProgressData({
          streak: data.streak_days || 0,
          totalHours: data.total_study_hours || 0,
          completedTasks: data.plans_completed || 0,
          weeklyGoal: 28,
          currentWeekHours: Math.min(data.weekly_hours || 0, 28),
          activePlans: data.active_plans || 0,
          averageDailyHours: data.average_daily_hours || 0,
        });
      }
    } catch (error) {
      console.error('Error loading data:', error);
      setError('Unable to connect to the server. Please make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const loadTodaysTasks = (plan) => {
    if (!plan || !plan.weekly_plans || !Array.isArray(plan.weekly_plans) || plan.weekly_plans.length === 0) {
      setTodaysTasks([]);
      return;
    }

    // Get today's day of week
    const today = new Date();
    const dayName = today.toLocaleDateString('en-US', { weekday: 'long' });
    
    // Get current week (simplified - use first week for demo)
    const currentWeek = plan.weekly_plans[0];
    if (currentWeek && currentWeek.daily_tasks && currentWeek.daily_tasks[dayName]) {
      const tasks = currentWeek.daily_tasks[dayName].map(task => ({
        id: task.task_id || `task_${Math.random().toString(36).substr(2, 9)}`,
        title: task.topic || 'Untitled Task',
        description: task.description || '',
        hours: task.estimated_hours || 0,
        priority: task.priority || 'Medium',
        subject: task.subject || 'General',
        resources: Array.isArray(task.resources) ? task.resources : [],
        completed: false, // This would come from user progress data
      }));
      setTodaysTasks(tasks);
    } else {
      setTodaysTasks([]);
    }
  };

  const handleTaskToggle = (taskId) => {
    setTodaysTasks(prev => 
      prev.map(task => 
        task.id === taskId 
          ? { ...task, completed: !task.completed }
          : task
      )
    );
  };

  const handlePlanChange = (planId) => {
    const plan = plans.find(p => p.plan_id === planId);
    if (plan) {
      setSelectedPlan(plan);
      loadTodaysTasks(plan);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Not specified';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getPriorityColor = (priority) => {
    switch (priority?.toLowerCase()) {
      case 'high': return 'bg-red-100 text-red-800 border-red-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const handleSubmitProgress = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess('');

    try {
      const completedTaskIds = todaysTasks
        .filter(task => task.completed)
        .map(task => task.id);

      const progressUpdate = {
        task_ids: completedTaskIds,
        hours_studied: parseFloat(studyHours) || 0,
        notes: notes.trim(),
        mood_rating: moodRating,
      };

      const response = await apiService.updateDailyProgress(progressUpdate);
      
      if (response.success) {
        setSuccess('Progress updated successfully!');
        setStudyHours('');
        setNotes('');
        loadAllData(); // Refresh data
      } else {
        setError(response.message || 'Failed to update progress');
      }
    } catch (error) {
      console.error('Error updating progress:', error);
      setError('Failed to update progress. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const completedTasksToday = todaysTasks.filter(task => task.completed).length;
  const totalTasksToday = todaysTasks.length;
  const todayCompletionRate = totalTasksToday > 0 ? (completedTasksToday / totalTasksToday) * 100 : 0;
  const weeklyProgress = (progressData.currentWeekHours / progressData.weeklyGoal) * 100;

  const moodEmojis = ['😢', '😕', '😐', '😊', '🤩'];

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-24 bg-gray-200 rounded"></div>
            ))}
          </div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Progress Tracking</h1>
        <p className="text-gray-600 mt-2">
          Track your daily progress and maintain your study streak
        </p>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 flex items-center space-x-3">
          <ExclamationTriangleIcon className="w-6 h-6 text-red-500" />
          <div>
            <p className="text-red-800 font-medium">Error</p>
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        </div>
      )}

      {/* Success Message */}
      {success && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6 flex items-center space-x-3">
          <CheckCircleIcon className="w-6 h-6 text-green-500" />
          <p className="text-green-800 font-medium">{success}</p>
        </div>
      )}

      {/* Plan Selection */}
      {plans.length > 0 && (
        <div className="card mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Select Study Plan</h3>
          <div className="space-y-3">
            {plans.map((plan) => (
              <div
                key={plan.plan_id}
                className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                  selectedPlan?.plan_id === plan.plan_id
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => handlePlanChange(plan.plan_id)}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium text-gray-900">{plan.exam_name}</h4>
                    <p className="text-sm text-gray-600">
                      Created: {formatDate(plan.created_at)} • 
                      Duration: {plan.total_duration_days || plan.duration_days} days •
                      Status: {plan.status}
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    {selectedPlan?.plan_id === plan.plan_id && (
                      <CheckCircleIcon className="w-5 h-5 text-primary-500" />
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* No Plans State */}
      {plans.length === 0 && (
        <div className="text-center py-12">
          <AcademicCapIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-medium text-gray-900 mb-2">
            No study plans found
          </h3>
          <p className="text-gray-600 mb-6">
            Create a study plan first to start tracking your progress
          </p>
          <Link to="/plans" className="btn-primary">
            Go to Study Plans
          </Link>
        </div>
      )}

      {/* Stats Cards */}
      {selectedPlan && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="card">
              <div className="flex items-center">
                <div className="p-3 rounded-lg bg-orange-100">
                  <FireIcon className="w-6 h-6 text-orange-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Study Streak</p>
                  <p className="text-2xl font-bold text-gray-900">{progressData.streak} days</p>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="flex items-center">
                <div className="p-3 rounded-lg bg-blue-100">
                  <ClockIcon className="w-6 h-6 text-blue-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Hours</p>
                  <p className="text-2xl font-bold text-gray-900">{progressData.totalHours}h</p>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="flex items-center">
                <div className="p-3 rounded-lg bg-green-100">
                  <CheckCircleIcon className="w-6 h-6 text-green-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Today's Tasks</p>
                  <p className="text-2xl font-bold text-gray-900">{completedTasksToday}/{totalTasksToday}</p>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="flex items-center">
                <div className="p-3 rounded-lg bg-purple-100">
                  <ChartBarIcon className="w-6 h-6 text-purple-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Weekly Progress</p>
                  <p className="text-2xl font-bold text-gray-900">{Math.round(weeklyProgress)}%</p>
                </div>
              </div>
            </div>
          </div>

          {/* Today's Tasks */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            <div className="card">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900">
                  Today's Tasks ({new Date().toLocaleDateString('en-US', { weekday: 'long' })})
                </h3>
                <span className="text-sm text-gray-600">
                  {Math.round(todayCompletionRate)}% Complete
                </span>
              </div>

              {todaysTasks.length === 0 ? (
                <div className="text-center py-8">
                  <CalendarIcon className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-600">No tasks scheduled for today</p>
                  <p className="text-sm text-gray-500 mt-1">
                    {selectedPlan && 'Check your study plan for upcoming tasks'}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {todaysTasks.map((task) => (
                    <div
                      key={task.id}
                      className={`p-4 border rounded-lg transition-colors ${
                        task.completed 
                          ? 'bg-green-50 border-green-200' 
                          : 'bg-white border-gray-200'
                      }`}
                    >
                      <div className="flex items-start space-x-3">
                        <button
                          onClick={() => handleTaskToggle(task.id)}
                          className={`mt-1 w-5 h-5 rounded border-2 flex items-center justify-center ${
                            task.completed
                              ? 'bg-green-500 border-green-500 text-white'
                              : 'border-gray-300 hover:border-gray-400'
                          }`}
                        >
                          {task.completed && <CheckCircleIcon className="w-3 h-3" />}
                        </button>
                        
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className={`font-medium ${
                              task.completed ? 'text-green-800' : 'text-gray-900'
                            }`}>
                              {task.title}
                            </h4>
                            <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getPriorityColor(task.priority)}`}>
                              {task.priority}
                            </span>
                          </div>
                          
                          <p className="text-sm text-gray-600 mb-2">{task.description}</p>
                          
                          <div className="flex items-center justify-between text-sm">
                            <div className="flex items-center space-x-4">
                              <span className="text-gray-600">
                                <ClockIcon className="w-4 h-4 inline mr-1" />
                                {task.hours}h
                              </span>
                              <span className="text-gray-600">
                                <BookOpenIcon className="w-4 h-4 inline mr-1" />
                                {task.subject}
                              </span>
                            </div>
                          </div>
                          
                          {task.resources && task.resources.length > 0 && (
                            <div className="mt-2">
                              <p className="text-xs text-gray-500 mb-1">Resources:</p>
                              <div className="flex flex-wrap gap-1">
                                {task.resources.map((resource, index) => (
                                  <span
                                    key={index}
                                    className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded"
                                  >
                                    {resource}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Progress Update Form */}
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Update Today's Progress</h3>
              
              <form onSubmit={handleSubmitProgress} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Hours Studied Today
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    max="24"
                    value={studyHours}
                    onChange={(e) => setStudyHours(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    placeholder="e.g., 3.5"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Study Notes & Reflections
                  </label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    placeholder="What did you learn today? Any challenges or insights?"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Mood & Energy Level
                  </label>
                  <div className="flex space-x-2">
                    {moodEmojis.map((emoji, index) => (
                      <button
                        key={index}
                        type="button"
                        onClick={() => setMoodRating(index + 1)}
                        className={`p-2 rounded-lg text-xl ${
                          moodRating === index + 1
                            ? 'bg-primary-100 border-2 border-primary-300'
                            : 'bg-gray-100 border-2 border-transparent hover:bg-gray-200'
                        }`}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    1 = Very Low, 5 = Excellent
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full btn-primary"
                >
                  {loading ? 'Updating...' : 'Update Progress'}
                </button>
              </form>
            </div>
          </div>

          {/* Plan Milestones */}
          {selectedPlan.milestones && selectedPlan.milestones.length > 0 && (
            <div className="card mb-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Study Plan Milestones</h3>
              <div className="space-y-3">
                {selectedPlan.milestones.map((milestone, index) => (
                  <div key={index} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                    <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center text-sm font-medium">
                      {index + 1}
                    </div>
                    <span className="text-gray-900">{milestone}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Study Tips */}
          {selectedPlan.tips && selectedPlan.tips.length > 0 && (
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Study Tips for {selectedPlan.exam_name}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {selectedPlan.tips.map((tip, index) => (
                  <div key={index} className="flex items-start space-x-3 p-4 bg-blue-50 rounded-lg">
                    <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-sm font-medium">
                      {index + 1}
                    </div>
                    <span className="text-blue-900 text-sm">{tip}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Progress;
