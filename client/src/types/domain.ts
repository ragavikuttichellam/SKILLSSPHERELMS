export type Role = 'student' | 'trainer' | 'recruiter' | 'admin';

export type PricingPlan = 'free' | 'pro' | 'enterprise';

export interface SkillSphereUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatarUrl?: string;
  resume?: {
    url?: string;
    score?: number;
    aiFeedback?: string;
  };
}

export interface CourseSummary {
  id: string;
  title: string;
  slug: string;
  category?: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  price: number;
  premium: boolean;
  progressPercent?: number;
}

export interface JobSummary {
  id: string;
  title: string;
  companyName?: string;
  location?: string;
  remote: boolean;
  skills: string[];
  matchScore?: number;
}

export interface DashboardSignals {
  learningScore: number;
  coursesCompleted: number;
  jobReadinessScore: number;
  resumeStrength: number;
  aiSessions: number;
}
