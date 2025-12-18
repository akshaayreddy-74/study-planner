import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import apiService from '../services/api';
import {
  PlusIcon,
  CalendarIcon,
  ClockIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  TrashIcon,
  EyeIcon,
} from '@heroicons/react/24/outline';

const Plans = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(null);

  useEffect(() => {
    loadPlans();
  }, []);

  const loadPlans = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await apiService.getUserPlans();
      
      if (response.success) {
        const plans = response.data || [];
        setPlans(plans);
      } else {
        console.error('Plans request failed:', response.message);
        setError(response.message || 'Failed to load plans');
      }
    } catch (error) {
      console.error('Error loading plans:', error);
      setError(`Unable to connect to the server: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePlan = async (planId, examName) => {
    if (!window.confirm(`Are you sure you want to delete the plan for "${examName}"? This action cannot be undone.`)) {
      return;
    }

    try {
      setDeleteLoading(planId);
      const response = await apiService.deletePlan(planId);
      
      if (response.success) {
        setPlans(plans.filter(plan => plan.plan_id !== planId));
      } else {
        alert('Failed to delete plan: ' + (response.message || 'Unknown error'));
      }
    } catch (error) {
      console.error('Error deleting plan:', error);
      alert('Failed to delete plan. Please try again.');
    } finally {
      setDeleteLoading(null);
    }
  };

  const handleGenerateSampleData = async () => {
    try {
      setLoading(true);
      const response = await apiService.generateSampleData();
      
      if (response.success) {
        await loadPlans(); // Reload plans to show new data
      } else {
        setError('Failed to generate sample data: ' + response.message);
      }
    } catch (error) {
      console.error('Error generating sample data:', error);
      setError('Failed to generate sample data. Please try again.');
    }
  };

  const getProgressColor = (progress) => {
    if (progress < 0.3) return 'bg-red-500';
    if (progress < 0.7) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-6">
          <div className="flex justify-between items-center">
            <div className="h-8 bg-gray-200 rounded w-1/4"></div>
            <div className="h-10 bg-gray-200 rounded w-32"></div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-64 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center mb-8">
        <div className="mb-4 lg:mb-0">
          <h1 className="text-3xl font-bold text-gray-900">Study Plans</h1>
          <p className="text-gray-600 mt-2">
            Manage your AI-generated study plans and track progress
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={handleGenerateSampleData}
            className="btn-secondary flex items-center space-x-2"
            disabled={loading}
          >
            <span>{loading ? 'Generating...' : 'Generate Sample Data'}</span>
          </button>
          <Link
            to="/plans/create"
            className="btn-primary flex items-center space-x-2"
          >
            <PlusIcon className="w-5 h-5" />
            <span>Create New Plan</span>
          </Link>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 flex items-center space-x-3">
          <ExclamationTriangleIcon className="w-6 h-6 text-red-500" />
          <div>
            <p className="text-red-800 font-medium">Unable to load study plans</p>
            <p className="text-red-600 text-sm">{error}</p>
            <button
              onClick={loadPlans}
              className="text-red-600 hover:text-red-800 text-sm font-medium mt-1"
            >
              Try again
            </button>
          </div>
        </div>
      )}

      {/* Plans Grid */}
      {plans.length === 0 && !error ? (
        <div className="text-center py-12">
          <CalendarIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-medium text-gray-900 mb-2">
            No study plans yet
          </h3>
          <p className="text-gray-600 mb-6 max-w-md mx-auto">
            Create your first AI-powered study plan to get started with personalized learning paths
            tailored to your goals and schedule.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link to="/plans/create" className="btn-primary">
              Create Your First Plan
            </Link>
            <button 
              onClick={handleGenerateSampleData}
              className="btn-secondary"
              disabled={loading}
            >
              {loading ? 'Generating...' : 'Generate Sample Data'}
            </button>
          </div>
          
          {/* Additional Info */}
          <div className="mt-8 p-6 bg-blue-50 rounded-lg max-w-2xl mx-auto">
            <h4 className="font-medium text-blue-900 mb-2">What you can do:</h4>
            <ul className="text-sm text-blue-800 space-y-1 text-left">
              <li>• Create custom study plans for any exam or subject</li>
              <li>• Get AI-generated daily schedules and study recommendations</li>
              <li>• Track your progress and adjust your plan as needed</li>
              <li>• Generate sample data to explore the features</li>
            </ul>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {plans.map((plan) => (
            <div key={plan.plan_id} className="card hover:shadow-lg transition-shadow">
              {/* Plan Header */}
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-bold text-gray-900 mb-1">
                    {plan.exam_name}
                  </h3>
                  <p className="text-sm text-gray-600">
                    Created {formatDate(plan.created_at)}
                  </p>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => navigate(`/plans/${plan.plan_id}`)}
                    className="p-2 text-gray-400 hover:text-blue-600"
                    title="View plan"
                  >
                    <EyeIcon className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => handleDeletePlan(plan.plan_id, plan.exam_name)}
                    className="p-2 text-gray-400 hover:text-red-600"
                    title="Delete plan"
                    disabled={deleteLoading === plan.plan_id}
                  >
                    {deleteLoading === plan.plan_id ? (
                      <div className="w-5 h-5 border-2 border-gray-300 border-t-red-600 rounded-full animate-spin"></div>
                    ) : (
                      <TrashIcon className="w-5 h-5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Plan Stats */}
              <div className="space-y-3 mb-4">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center space-x-2">
                    <ClockIcon className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-600">Duration</span>
                  </div>
                  <span className="font-medium">{plan.duration_days} days</span>
                </div>

                {plan.target_score && (
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center space-x-2">
                      <CheckCircleIcon className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-600">Target</span>
                    </div>
                    <span className="font-medium">{plan.target_score}</span>
                  </div>
                )}

                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center space-x-2">
                    <CalendarIcon className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-600">Progress</span>
                  </div>
                  <span className="font-medium">{Math.round((plan.progress || 0) * 100)}%</span>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="mb-4">
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all duration-300 ${getProgressColor(plan.progress || 0)}`}
                    style={{ width: `${(plan.progress || 0) * 100}%` }}
                  ></div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-2">
                <button
                  onClick={() => navigate(`/plans/${plan.plan_id}`)}
                  className="flex-1 btn-primary text-sm flex items-center justify-center space-x-1"
                >
                  <EyeIcon className="w-4 h-4" />
                  <span>View Details</span>
                </button>
                <button
                  onClick={() => navigate('/progress')}
                  className="flex-1 btn-secondary text-sm"
                >
                  Track Progress
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Plan CTA */}
      {plans.length > 0 && (
        <div className="mt-12 text-center bg-gradient-to-r from-primary-50 to-secondary-50 rounded-lg p-8">
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Ready for another challenge?
          </h3>
          <p className="text-gray-600 mb-4">
            Create additional study plans for different subjects or goals
          </p>
          <Link to="/plans/create" className="btn-primary">
            Create Another Plan
          </Link>
        </div>
      )}
    </div>
  );
};

export default Plans;
