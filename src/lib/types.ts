
// src/lib/types.ts
export type UserRole = 'student' | 'mentor' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  password?: string;
  avatarDataUrl?: string | null;
  roleSpecificTitle?: string;
  bio?: string;
  university?: string;
  createdAt?: Date | null;
  updatedAt?: Date | null;
  major?: string;
  skills?: string;
  interests?: string;
}

export type IdeaStatus = 'Pending Review' | 'Under Review' | 'FeedbackProvided' | 'Approved' | 'Rejected' | 'Draft';

export interface Milestone {
  id: string;
  title: string;
  description?: string;
  status: 'To Do' | 'In Progress' | 'Completed';
  dueDate?: string;
}

export interface Idea {
  id: string;
  title: string;
  description: string;
  studentId: string;
  studentName?: string;
  status: IdeaStatus;
  submissionDate: string;
  supportingDocuments?: File[];
  feedbackIds?: string[];
  milestones?: Milestone[];
}

// Matches AnalyzeStartupIdeaOutput from src/ai/flows/analyze-startup-idea.ts
export interface AIAnalysisOutput {
  summary: string;
  strengths: string;
  weaknesses: string;
  suggestions: string;
  formattedFeedback: string;
}

export interface Feedback {
  id: string;
  ideaId: string;
  mentorId: string;
  mentorName?: string;
  comments: string;
  feedbackDate: string;
  aiAnalysisCache?: AIAnalysisOutput;
}

export type ActivityLogType = 'idea_submission' | 'feedback_provided' | 'user_role_changed' | 'user_added';

export interface ActivityLogEntry {
  id: string;
  type: ActivityLogType;
  timestamp: string;
  description: string;
  relatedId?: string;
  userName?: string;
  targetName?: string;
}
