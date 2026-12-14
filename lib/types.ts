export type UserRole = "RECRUITER" | "APPLICANT";
export type JobStatus = "OPEN" | "CLOSED";
export type ProcessingState = "PROCESSING" | "COMPLETED" | "FAILED";
export type ApplicationStatus =
  | "PENDING"
  | "SHORTLISTED"
  | "ON_HOLD"
  | "REJECTED";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt?: string;
}

export interface Job {
  id: string;
  recruiterId: string;
  title: string;
  description: string;
  requiredSkills: string[];
  minExperienceYears: number;
  status: JobStatus;
  createdAt: string;
  updatedAt: string;
  recruiter?: {
    id: string;
    name: string;
    email: string;
  };
  _count?: {
    applications: number;
  };
}

export interface ParsedResumeData {
  candidateName?: string;
  email?: string | null;
  phone?: string | null;
  location?: string | null;
  yearsOfExperience?: number;
  skills?: string[];
  recentRoles?: Array<{
    title: string;
    company: string;
    duration: string;
  }>;
  education?: string[];
}

export interface ResumeFeedback {
  overallAssessment: string;
  missingKeywords: string[];
  improvementTips: string[];
  suggestedBulletRewrites: string[];
}

export interface InterviewQuestionItem {
  question: string;
  focusArea: string;
  expectedSignals: string;
}

export interface InterviewQuestions {
  technical: InterviewQuestionItem[];
  behavioral: InterviewQuestionItem[];
  gapProbing: InterviewQuestionItem[];
}

export interface Application {
  id: string;
  jobId: string;
  applicantId: string;
  resumeStoragePath: string;
  originalFileName: string;
  extractedText: string;
  parsedData: ParsedResumeData | null;
  matchScore: number | null;
  matchSummary: string | null;
  strengths: string[];
  missingSkills: string[];
  resumeFeedback: ResumeFeedback | null;
  interviewQuestions: InterviewQuestions | null;
  processingState: ProcessingState;
  status: ApplicationStatus;
  createdAt: string;
  updatedAt: string;
  job?: {
    id: string;
    title: string;
    description?: string;
    status: JobStatus;
    requiredSkills: string[];
    minExperienceYears: number;
    createdAt?: string;
  };
  applicant?: {
    id: string;
    name: string;
    email: string;
  };
}

export interface RecruiterStats {
  totalJobs: number;
  openJobs: number;
  closedJobs: number;
  totalApplications: number;
  completedAiCount: number;
  processingCount: number;
  failedCount: number;
  averageMatchScore: number;
  statusBreakdown: Record<ApplicationStatus, number>;
  scoreDistribution: Array<{
    range: string;
    label: string;
    count: number;
  }>;
  topMissingSkills: Array<{
    skill: string;
    count: number;
  }>;
  jobsOverview: Array<{
    id: string;
    title: string;
    status: JobStatus;
    applicantCount: number;
    shortlistedCount: number;
    avgScore: number | null;
  }>;
  recentApplications: Array<{
    id: string;
    jobId: string;
    jobTitle: string;
    applicantName: string;
    applicantEmail: string;
    matchScore: number | null;
    status: ApplicationStatus;
    processingState: ProcessingState;
    createdAt: string;
  }>;
}
