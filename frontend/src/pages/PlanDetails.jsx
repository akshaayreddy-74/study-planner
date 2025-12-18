import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import apiService from '../services/api';
import {
  ArrowLeftIcon,
  CalendarIcon,
  ClockIcon,
  CheckCircleIcon,
  BookOpenIcon,
  ChartBarIcon,
  PencilIcon,
  TrashIcon,
} from '@heroicons/react/24/outline';

const PlanDetails = () => {
  const { planId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    if (planId) {
      loadPlanDetails();
    }
  }, [planId]);

  const loadPlanDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Get specific plan details
      const response = await apiService.getStudyPlan(planId);
      
      if (response && response.success) {
        setPlan(response.data);
      } else {
        setError(response?.message || 'Failed to load plan details');
      }
    } catch (error) {
      console.error('Error loading plan details:', error);
      setError('Unable to load plan details. Please ensure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePlan = async () => {
    if (!window.confirm(`Are you sure you want to delete the plan for "${plan.exam_name}"? This action cannot be undone.`)) {
      return;
    }

    try {
      setDeleteLoading(true);
      const response = await apiService.deletePlan(planId);
      
      if (response.success) {
        navigate('/plans');
      } else {
        alert('Failed to delete plan: ' + (response.message || 'Unknown error'));
      }
    } catch (error) {
      console.error('Error deleting plan:', error);
      alert('Failed to delete plan. Please try again.');
    } finally {
      setDeleteLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getProgressColor = (progress) => {
    if (progress < 0.3) return 'bg-red-500';
    if (progress < 0.7) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      case 'paused': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-6">
          <div className="flex items-center space-x-4">
            <div className="w-8 h-8 bg-gray-200 rounded"></div>
            <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          </div>
          <div className="h-64 bg-gray-200 rounded-lg"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="h-48 bg-gray-200 rounded-lg"></div>
            <div className="h-48 bg-gray-200 rounded-lg"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="flex items-center mb-6">
          <button
            onClick={() => navigate('/plans')}
            className="mr-4 p-2 text-gray-600 hover:text-gray-800"
          >
            <ArrowLeftIcon className="w-6 h-6" />
          </button>
          <h1 className="text-2xl font-bold text-gray-900">Plan Details</h1>
        </div>
        
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <h3 className="text-lg font-medium text-red-800 mb-2">Error Loading Plan</h3>
          <p className="text-red-600 mb-4">{error}</p>
          <div className="space-x-4">
            <button
              onClick={loadPlanDetails}
              className="btn-primary"
            >
              Try Again
            </button>
            <Link to="/plans" className="btn-secondary">
              Back to Plans
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!plan) {
    return (
      <div className="p-6">
        <div className="flex items-center mb-6">
          <button
            onClick={() => navigate('/plans')}
            className="mr-4 p-2 text-gray-600 hover:text-gray-800"
          >
            <ArrowLeftIcon className="w-6 h-6" />
          </button>
          <h1 className="text-2xl font-bold text-gray-900">Plan Not Found</h1>
        </div>
        
        <div className="text-center py-12">
          <p className="text-gray-600 mb-4">The requested study plan could not be found.</p>
          <Link to="/plans" className="btn-primary">
            Back to Plans
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center">
          <button
            onClick={() => navigate('/plans')}
            className="mr-4 p-2 text-gray-600 hover:text-gray-800 rounded-lg hover:bg-gray-100"
          >
            <ArrowLeftIcon className="w-6 h-6" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{plan.exam_name}</h1>
            <p className="text-gray-600 mt-1">
              Created on {formatDate(plan.created_at)}
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(plan.status)}`}>
            {plan.status?.charAt(0).toUpperCase() + plan.status?.slice(1) || 'Active'}
          </span>
          <button
            onClick={handleDeletePlan}
            disabled={deleteLoading}
            className="p-2 text-gray-400 hover:text-red-600 rounded-lg hover:bg-gray-100"
            title="Delete plan"
          >
            {deleteLoading ? (
              <div className="w-5 h-5 border-2 border-gray-300 border-t-red-600 rounded-full animate-spin"></div>
            ) : (
              <TrashIcon className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Plan Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="card">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <ClockIcon className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Duration</p>
              <p className="text-2xl font-bold text-gray-900">{plan.duration_days || plan.total_duration_days} days</p>
            </div>
          </div>
        </div>

        {plan.target_score && (
          <div className="card">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircleIcon className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Target Score</p>
                <p className="text-2xl font-bold text-gray-900">{plan.target_score}</p>
              </div>
            </div>
          </div>
        )}

        <div className="card">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <ChartBarIcon className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Progress</p>
              <p className="text-2xl font-bold text-gray-900">{Math.round((plan.progress || 0) * 100)}%</p>
            </div>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="card mb-8">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold text-gray-900">Overall Progress</h3>
          <span className="text-sm text-gray-600">{Math.round((plan.progress || 0) * 100)}% Complete</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div
            className={`h-3 rounded-full transition-all duration-300 ${getProgressColor(plan.progress || 0)}`}
            style={{ width: `${(plan.progress || 0) * 100}%` }}
          ></div>
        </div>
      </div>

      {/* Study Plan Milestones */}
      {plan.milestones && plan.milestones.length > 0 && (
        <div className="card mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Study Milestones</h3>
          <div className="space-y-3">
            {plan.milestones.map((milestone, index) => (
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

      {/* Weekly Schedule Overview */}
      {plan.weekly_plans && plan.weekly_plans.length > 0 && (
        <div className="card mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Weekly Schedule (Week 1 Sample)</h3>
          <div className="space-y-4">
            {Object.entries(plan.weekly_plans[0].daily_tasks || {}).map(([day, tasks]) => (
              <div key={day} className="border border-gray-200 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-3 flex items-center">
                  <CalendarIcon className="w-5 h-5 mr-2 text-gray-400" />
                  {day}
                </h4>
                <div className="space-y-2">
                  {tasks.map((task, taskIndex) => (
                    <div key={taskIndex} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{task.topic}</p>
                        <p className="text-sm text-gray-600">{task.description}</p>
                        <div className="flex items-center space-x-4 mt-1">
                          <span className="text-xs text-gray-500">
                            <ClockIcon className="w-3 h-3 inline mr-1" />
                            {task.estimated_hours}h
                          </span>
                          <span className="text-xs text-gray-500">Subject: {task.subject}</span>
                          <span className={`px-2 py-1 text-xs rounded ${
                            task.priority === 'High' ? 'bg-red-100 text-red-700' :
                            task.priority === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                            'bg-green-100 text-green-700'
                          }`}>
                            {task.priority}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Study Tips */}
      {plan.tips && plan.tips.length > 0 && (
        <div className="card mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Study Tips</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {plan.tips.map((tip, index) => (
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

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4">
        <Link
          to="/progress"
          className="btn-primary flex items-center justify-center space-x-2"
        >
          <PencilIcon className="w-5 h-5" />
          <span>Update Progress</span>
        </Link>
        <button
          onClick={() => navigate('/plans/create')}
          className="btn-secondary flex items-center justify-center space-x-2"
        >
          <BookOpenIcon className="w-5 h-5" />
          <span>Create New Plan</span>
        </button>
      </div>
    </div>
  );
};

export default PlanDetails;
