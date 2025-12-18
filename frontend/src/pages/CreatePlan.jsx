import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import apiService from '../services/api';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';

const CreatePlan = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    exam_name: '',
    duration_days: '',
    target_score: '',
    current_level: '',
    syllabus: '',
    study_hours_per_day: '4',
    preferred_subjects: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [createdPlanId, setCreatedPlanId] = useState(null);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const planData = {
        ...formData,
        duration_days: parseInt(formData.duration_days),
        study_hours_per_day: parseInt(formData.study_hours_per_day),
        preferred_subjects: formData.preferred_subjects
          ? formData.preferred_subjects.split(',').map(s => s.trim())
          : [],
      };

      const response = await apiService.generateStudyPlan(planData);
      
      if (response.success) {
        const planId = response.data?.plan_id;
        setCreatedPlanId(planId);
        setSuccess({
          message: `🎉 Success! Your study plan for "${formData.exam_name}" has been generated with detailed daily tasks, milestones, and personalized recommendations.`,
          planId: planId
        });
        
        // Don't navigate immediately - let user see the success message and choose what to do next
      } else {
        setError(response.message || 'Failed to create study plan');
      }
    } catch (error) {
      console.error('Error creating study plan:', error);
      setError(error.message || 'Failed to create study plan');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeftIcon className="w-5 h-5 mr-2" />
          Back
        </button>
        <h1 className="text-3xl font-bold text-gray-900">Create Study Plan</h1>
        <p className="text-gray-600 mt-2">
          Let our AI create a personalized study plan tailored to your goals and schedule.
        </p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-6">
          <div className="flex items-start">
            <div className="flex-shrink-0">
              <svg className="h-6 w-6 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="ml-3 flex-1">
              <h3 className="text-lg font-medium text-green-800 mb-2">
                🎉 Study Plan Generated Successfully!
              </h3>
              <p className="text-green-700 mb-4">
                {success.message}
              </p>
              
              {/* Quick Plan Summary */}
              <div className="bg-white border border-green-200 rounded-lg p-4 mb-4">
                <h4 className="font-medium text-gray-900 mb-2">📚 Your Plan Includes:</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
                  <div className="flex items-center space-x-2">
                    <span className="text-blue-600">📅</span>
                    <span className="text-gray-700">{formData.duration_days} day schedule</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-purple-600">⏰</span>
                    <span className="text-gray-700">{formData.study_hours_per_day}h daily study</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-orange-600">🎯</span>
                    <span className="text-gray-700">Daily tasks & milestones</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-green-600">💡</span>
                    <span className="text-gray-700">AI study tips</span>
                  </div>
                </div>
                <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                  <p className="text-sm text-blue-800">
                    <strong>What's Generated:</strong> Complete weekly schedules, daily tasks with priorities, 
                    study milestones, personalized tips, and resource recommendations - all tailored to your 
                    {formData.current_level ? ` ${formData.current_level.toLowerCase()}` : ''} level and 
                    {formData.target_score ? ` ${formData.target_score} target` : ' goals'}.
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                {success.planId && (
                  <button
                    onClick={() => navigate(`/plans/${success.planId}`)}
                    className="btn-primary flex items-center justify-center space-x-2"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                    <span>View My Study Plan</span>
                  </button>
                )}
                <button
                  onClick={() => navigate('/plans')}
                  className="btn-secondary flex items-center justify-center space-x-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                  <span>All Study Plans</span>
                </button>
                <button
                  onClick={() => navigate('/progress')}
                  className="btn-secondary flex items-center justify-center space-x-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 00-2-2z" />
                  </svg>
                  <span>Start Tracking Progress</span>
                </button>
                <button
                  onClick={() => {
                    setSuccess(null);
                    setCreatedPlanId(null);
                    setFormData({
                      exam_name: '',
                      duration_days: '',
                      target_score: '',
                      current_level: '',
                      syllabus: '',
                      study_hours_per_day: '4',
                      preferred_subjects: '',
                    });
                  }}
                  className="btn-secondary flex items-center justify-center space-x-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  <span>Create Another Plan</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Basic Information</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="exam_name" className="block text-sm font-medium text-gray-700 mb-2">
                Exam/Course Name *
              </label>
              <input
                type="text"
                id="exam_name"
                name="exam_name"
                required
                value={formData.exam_name}
                onChange={handleChange}
                className="input-field"
                placeholder="e.g., UPSC Civil Services, GRE, Data Science Bootcamp"
              />
            </div>

            <div>
              <label htmlFor="duration_days" className="block text-sm font-medium text-gray-700 mb-2">
                Study Duration (Days) *
              </label>
              <input
                type="number"
                id="duration_days"
                name="duration_days"
                required
                min="1"
                max="1095"
                value={formData.duration_days}
                onChange={handleChange}
                className="input-field"
                placeholder="e.g., 365"
              />
            </div>

            <div>
              <label htmlFor="target_score" className="block text-sm font-medium text-gray-700 mb-2">
                Target Score/Grade
              </label>
              <input
                type="text"
                id="target_score"
                name="target_score"
                value={formData.target_score}
                onChange={handleChange}
                className="input-field"
                placeholder="e.g., 95%, Rank < 100, Grade A"
              />
            </div>

            <div>
              <label htmlFor="current_level" className="block text-sm font-medium text-gray-700 mb-2">
                Current Knowledge Level
              </label>
              <select
                id="current_level"
                name="current_level"
                value={formData.current_level}
                onChange={handleChange}
                className="input-field"
              >
                <option value="">Select your level</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
          </div>
        </div>

        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Study Preferences</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="study_hours_per_day" className="block text-sm font-medium text-gray-700 mb-2">
                Study Hours Per Day *
              </label>
              <select
                id="study_hours_per_day"
                name="study_hours_per_day"
                required
                value={formData.study_hours_per_day}
                onChange={handleChange}
                className="input-field"
              >
                <option value="2">2 hours</option>
                <option value="3">3 hours</option>
                <option value="4">4 hours</option>
                <option value="5">5 hours</option>
                <option value="6">6 hours</option>
                <option value="7">7 hours</option>
                <option value="8">8 hours</option>
                <option value="9">9 hours</option>
                <option value="10">10 hours</option>
              </select>
            </div>

            <div>
              <label htmlFor="preferred_subjects" className="block text-sm font-medium text-gray-700 mb-2">
                Preferred Subjects
              </label>
              <input
                type="text"
                id="preferred_subjects"
                name="preferred_subjects"
                value={formData.preferred_subjects}
                onChange={handleChange}
                className="input-field"
                placeholder="e.g., Mathematics, Physics, History (comma-separated)"
              />
              <p className="text-xs text-gray-500 mt-1">
                Separate multiple subjects with commas
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Syllabus & Topics</h2>
          
          <div>
            <label htmlFor="syllabus" className="block text-sm font-medium text-gray-700 mb-2">
              Syllabus or Topics to Cover
            </label>
            <textarea
              id="syllabus"
              name="syllabus"
              rows={6}
              value={formData.syllabus}
              onChange={handleChange}
              className="input-field"
              placeholder="Describe the syllabus, topics, or areas you need to focus on. The more detailed, the better your personalized plan will be."
            />
            <p className="text-xs text-gray-500 mt-1">
              Optional: Provide details about what you need to study. Our AI will use this to create a more targeted plan.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between pt-6">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="btn-secondary"
          >
            Cancel
          </button>
          
          <button
            type="submit"
            disabled={isLoading || success}
            className={`btn-primary flex items-center ${
              isLoading || success ? 'opacity-75 cursor-not-allowed' : ''
            }`}
          >
            {isLoading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                Generating Plan...
              </>
            ) : success ? (
              <>
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Plan Generated!
              </>
            ) : (
              <>
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                Generate Study Plan
              </>
            )}
          </button>
        </div>

        {isLoading && (
          <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mr-3"></div>
              <div>
                <h4 className="text-blue-800 font-medium">Creating Your Personalized Study Plan</h4>
                <p className="text-blue-600 text-sm mt-1">
                  Our AI is generating detailed daily tasks, milestones, and study recommendations just for you...
                </p>
              </div>
            </div>
          </div>
        )}
      </form>
    </div>
  );
};

export default CreatePlan;
