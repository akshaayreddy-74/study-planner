import { auth } from '../firebase';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

class ApiService {
  async getAuthToken() {
    const user = auth.currentUser;
    if (!user) {
      throw new Error('User not authenticated');
    }
    return await user.getIdToken();
  }

  async makeRequest(endpoint, options = {}) {
    try {
      const token = await this.getAuthToken();
      
      const config = {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          ...options.headers,
        },
        ...options,
      };

      const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('Request failed:', errorData);
        throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
      }

      const responseData = await response.json();
      
      return responseData;
      
    } catch (error) {
      console.error('API request error:', error);
      throw error;
    }
  }

  // Study Planner API methods
  async generateStudyPlan(planData) {
    return this.makeRequest('/planner/generate-plan', {
      method: 'POST',
      body: JSON.stringify(planData),
    });
  }

  async getWeeklyAssignment(weekNumber) {
    return this.makeRequest(`/planner/weekly-assignment?week_number=${weekNumber}`);
  }

  async updateDailyProgress(progressData) {
    return this.makeRequest('/planner/daily-progress', {
      method: 'POST',
      body: JSON.stringify(progressData),
    });
  }

  async getStudyPlan(planId) {
    return this.makeRequest(`/planner/plan/${planId}`);
  }

  async getUserPlans() {
    return this.makeRequest('/planner/plans');
  }

  async getUserProgress() {
    return this.makeRequest('/planner/progress');
  }

  // User API methods
  async getUserProfile() {
    return this.makeRequest('/user/profile');
  }

  async validateToken() {
    return this.makeRequest('/user/validate-token', {
      method: 'POST',
    });
  }

  // Chat API methods
  async chatWithAI(message, context = null) {
    return this.makeRequest('/chat', {
      method: 'POST',
      body: JSON.stringify({ message, context }),
    });
  }

  async getStudyTips(subject, difficultyLevel = 'medium') {
    return this.makeRequest('/chat/study-tips', {
      method: 'POST',
      body: JSON.stringify({ subject, difficulty_level: difficultyLevel }),
    });
  }

  // Additional Study Planner API methods
  async deletePlan(planId) {
    return this.makeRequest(`/planner/plan/${planId}`, {
      method: 'DELETE',
    });
  }

  async updatePlan(planId, planData) {
    return this.makeRequest(`/planner/plan/${planId}`, {
      method: 'PUT',
      body: JSON.stringify(planData),
    });
  }

  // Additional Chat API methods
  async getChatHistory(limit = 50) {
    return this.makeRequest(`/chat/history?limit=${limit}`);
  }

  // Test endpoint
  async testConnection() {
    return this.makeRequest('/planner/test-connection');
  }

  // Generate sample data for testing
  async generateSampleData() {
    return this.makeRequest('/planner/generate-sample-data', {
      method: 'POST'
    });
  }
}

export const apiService = new ApiService();
export default apiService;
