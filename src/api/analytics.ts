import { apiClient } from './client';

export const analyticsApi = {
  all: () => apiClient.get('/analytics'),
  overview: () => apiClient.get('/analytics/overview'),
  histogram: () => apiClient.get('/analytics/score-histogram'),
  regions: () => apiClient.get('/analytics/regions'),
  farmTypes: () => apiClient.get('/analytics/farm-types'),
  recommendations: () => apiClient.get('/analytics/recommendations'),
  criteria: () => apiClient.get('/analytics/criteria'),
  status: () => apiClient.get('/analytics/status'),
};
