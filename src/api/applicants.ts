import { apiClient } from './client';
import type { Applicant, Page } from '../types';

export const applicantsApi = {
  list: (params?: { page?: number; size?: number }) =>
    apiClient.get<Page<Applicant>>('/applicants', { params }),

  get: (id: number) => apiClient.get<Applicant>(`/applicants/${id}`),

  getByRegion: (region: string) =>
    apiClient.get<Applicant[]>('/applicants/by-region', {
      params: { region },
    }),

  getRegions: () => apiClient.get<string[]>('/applicants/regions'),

  create: (data: Omit<Applicant, 'id' | 'createdAt' | 'updatedAt'>) =>
    apiClient.post<Applicant>('/applicants', data),

  update: (
    id: number,
    data: Partial<Omit<Applicant, 'id' | 'createdAt' | 'updatedAt'>>
  ) => apiClient.put<Applicant>(`/applicants/${id}`, data),

  delete: (id: number) => apiClient.delete(`/applicants/${id}`),
};
