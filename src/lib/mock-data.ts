import type { User, Idea, Feedback, IdeaStatus, UserRole } from './types';

export const mockUsers: User[] = [
  { id: 'user-admin-01', name: 'Admin User', email: 'admin@nexus.com', role: 'admin', password: 'password' },
  { id: 'user-mentor-01', name: 'Dr. Elara Vance', email: 'elara.vance@nexus.com', role: 'mentor', password: 'password' },
  { id: 'user-mentor-02', name: 'Prof. Kenji Tanaka', email: 'kenji.tanaka@nexus.com', role: 'mentor', password: 'password' },
  { id: 'user-student-01', name: 'Alice Wonderland', email: 'alice@nexus.com', role: 'student', password: 'password' },
  { id: 'user-student-02', name: 'Bob The Builder', email: 'bob@nexus.com', role: 'student', password: 'password' },
  { id: 'user-student-03', name: 'Charlie Brown', email: 'charlie@nexus.com', role: 'student', password: 'password' },
];

export const mockIdeas: Idea[] = [
  {
    id: 'idea-01',
    title: 'EcoSort - AI Waste Sorter',
    description: 'A smart bin that uses AI to automatically sort household waste into recyclables, compost, and landfill. Aims to improve recycling rates and reduce contamination.',
    studentId: 'user-student-01',
    studentName: 'Alice Wonderland',
    status: 'Pending Review',
    submissionDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
    feedbackIds: [],
  },
  {
    id: 'idea-02',
    title: 'ConnectU - Hyperlocal Skill Share',
    description: 'A platform connecting neighbors for skill sharing and local services. Example: gardening help for coding lessons. Focuses on community building and micro-task economy.',
    studentId: 'user-student-02',
    studentName: 'Bob The Builder',
    status: 'FeedbackProvided',
    submissionDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), // 5 days ago
    feedbackIds: ['feedback-01'],
  },
  {
    id: 'idea-03',
    title: 'StudyBuddy AI - Personalized Learning Paths',
    description: 'An AI tutor that creates personalized learning paths for students based on their learning style, pace, and knowledge gaps. Integrates with existing educational content.',
    studentId: 'user-student-01',
    studentName: 'Alice Wonderland',
    status: 'Under Review',
    submissionDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
    feedbackIds: [],
  },
   {
    id: 'idea-04',
    title: 'ArtisanConnect - Marketplace for Handmade Goods',
    description: 'A niche online marketplace for artisans to sell unique handmade goods directly to consumers. Focuses on storytelling and connecting buyers with makers.',
    studentId: 'user-student-03',
    studentName: 'Charlie Brown',
    status: 'Pending Review',
    submissionDate: new Date().toISOString(),
    feedbackIds: [],
  }
];

export const mockFeedback: Feedback[] = [
  {
    id: 'feedback-01',
    ideaId: 'idea-02',
    mentorId: 'user-mentor-01',
    mentorName: 'Dr. Elara Vance',
    comments: 'Interesting concept, Bob! The community aspect is strong. Consider the challenges of user acquisition and ensuring trust/safety on the platform. The monetization strategy needs further clarification.',
    feedbackDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days ago
  },
];
