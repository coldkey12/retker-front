import { apiClient } from './client';
import type { Application, Page } from '../types';

export const applicationsApi = {
  list: (params?: { page?: number; size?: number }) =>
    apiClient.get<Page<Application>>('/applications', { params }),

  get: (id: number) => apiClient.get<Application>(`/applications/${id}`),

  getByStatus: (status: string) =>
    apiClient.get<Application[]>('/applications/by-status', {
      params: { status },
    }),

  getByApplicant: (applicantId: number) =>
    apiClient.get<Application[]>(
      `/applications/by-applicant/${applicantId}`
    ),

  create: (data: {
    applicantId: number;
    programName: string;
    requestedAmount: number;
    purpose: string;
    plannedUsage: string;
  }) => apiClient.post<Application>('/applications', data),

  updateStatus: (id: number, status: string) =>
    apiClient.patch<Application>(`/applications/${id}/status`, null, {
      params: { status },
    }),

  delete: (id: number) => apiClient.delete(`/applications/${id}`),
};
