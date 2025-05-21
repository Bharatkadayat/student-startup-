
export type UserRole = 'student' | 'mentor' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  password?: string;
  // Extended profile fields for localStorage persistence
  avatarDataUrl?: string | null;
  roleSpecificTitle?: string;
  bio?: string;
  university?: string;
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
  dueDate?: string; // ISO date string
}

export interface Idea {
  id:string;
  title: string;
  description: string;
  studentId: string; // User ID of the student who submitted
  studentName?: string; // Denormalized for easier display
  status: IdeaStatus;
  submissionDate: string; // ISO date string
  supportingDocuments?: File[]; // Optional: for files, not fully implemented in UI
  feedbackIds?: string[]; // IDs of feedback entries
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
  mentorId: string; // User ID of the mentor
  mentorName?: string; // Denormalized for easier display
  comments: string;
  feedbackDate: string; // ISO date string
  aiAnalysisCache?: AIAnalysisOutput; // Optional: to store AI analysis if used
}

export type ActivityLogType = 'idea_submission' | 'feedback_provided' | 'user_role_changed' | 'user_added';

export interface ActivityLogEntry {
  id: string;
  type: ActivityLogType;
  timestamp: string; // ISO date string
  description: string; // e.g., "Alice Wonderland submitted 'EcoSort AI'"
  relatedId?: string; // ID of the related entity (e.g., ideaId, userId)
  userName?: string; // Name of the user who performed the action (formerly actorName)
  targetName?: string; // Name of the target (e.g., idea title, user name being acted upon)
}
