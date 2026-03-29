export interface AuthResponse {
  token: string;
  username: string;
  role: string;
}

export interface Applicant {
  id: number;
  businessName: string;
  iin: string;
  region: string;
  district?: string;
  farmType: string;
  landAreaHectares: number;
  yearsInOperation: number;
  employeeCount: number;
  annualRevenue: number;
  cropYieldTonnes?: number;
  hasIrrigation?: boolean;
  modernEquipmentCount?: number;
  previousSubsidyCount?: number;
  previousSubsidyTotalAmount?: number;
  previousSubsidyRepaymentRate?: number;
  outstandingDebtAmount?: number;
  complianceViolationCount?: number;
  organicCertified?: boolean;
  exportCapable?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export type ApplicationStatus = 'PENDING' | 'SCORED' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED';

export interface Application {
  id: number;
  applicantId: number;
  programName: string;
  requestedAmount: number;
  purpose: string;
  plannedUsage: string;
  status: ApplicationStatus;
  score?: number | null;
  riskLevel?: string | null;
  createdAt?: string;
  updatedAt?: string;
  applicant?: Applicant;
}

export interface ScoringBreakdown {
  criterionName: string;
  weight: number;
  rawValue: number;
  normalizedScore: number;
  weightedContribution: number;
  explanation: string;
}

export interface ScoringResult {
  id: number;
  applicationId: number;
  totalScore: number;
  rank: number | null;
  recommendation: string;
  modelVersion: string;
  summary: string;
  breakdowns: ScoringBreakdown[];
  scoredAt: string;
}

export interface ShortlistEntry {
  rank: number;
  applicationId: number;
  applicantId: number;
  businessName: string;
  region: string;
  farmType: string;
  requestedAmount: number;
  totalScore: number;
  recommendation: string;
  topFactors: { criterionName: string; weightedContribution: number; explanation: string }[];
}

export interface ShortlistResponse {
  totalCandidates: number;
  minScore: number;
  maxScore: number;
  averageScore: number;
  generatedAt: string;
  entries: ShortlistEntry[];
}

export interface AnalyticsData {
  [key: string]: unknown;
}

export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}
