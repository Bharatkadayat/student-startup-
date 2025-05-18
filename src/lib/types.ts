
export type UserRole = 'student' | 'mentor' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  // For mock purposes, password won't be stored or checked securely
  password?: string; 
}

export type IdeaStatus = 'Pending Review' | 'Under Review' | 'FeedbackProvided' | 'Approved' | 'Rejected';

export interface Idea {
  id: string;
  title: string;
  description: string;
  studentId: string; // User ID of the student who submitted
  studentName?: string; // Denormalized for easier display
  status: IdeaStatus;
  submissionDate: string; // ISO date string
  supportingDocuments?: File[]; // Optional: for files, not fully implemented in UI
  feedbackIds?: string[]; // IDs of feedback entries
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

// Matches AnalyzeStartupIdeaOutput from src/ai/flows/analyze-startup-idea.ts
export interface AIAnalysisOutput {
  summary: string;
  strengths: string;
  weaknesses: string;
  suggestions: string;
  formattedFeedback: string;
}
