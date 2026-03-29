import { apiClient } from './client';
import type { AuthResponse } from '../types';

export const authApi = {
  login: (username: string, password: string) =>
    apiClient.post<AuthResponse>('/auth/login', { username, password }),

  register: (username: string, password: string, fullName: string) =>
    apiClient.post<AuthResponse>('/auth/register', {
      username,
      password,
      fullName,
    }),
};
