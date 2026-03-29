import { apiClient } from './client';
import type { ScoringResult, ShortlistResponse } from '../types';

export interface RankingParams {
  region?: string;
  farmType?: string;
  programName?: string;
  recommendation?: string;
  minScore?: number;
  maxScore?: number;
  minLandArea?: number;
  maxLandArea?: number;
  minYears?: number;
  maxYears?: number;
  minRevenue?: number;
  maxRevenue?: number;
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
}

export const scoringApi = {
  scoreOne: (applicationId: number) =>
    apiClient.post<ScoringResult>(`/scoring/applications/${applicationId}`),

  scoreBatch: () =>
    apiClient.post<ScoringResult[]>('/scoring/batch'),

  shortlist: (params: { limit?: number; minScore?: number }) =>
    apiClient.post<ShortlistResponse>('/scoring/shortlist', null, { params }),

  ranking: (params: RankingParams) =>
    apiClient.get('/scoring/ranking', { params }),
};
