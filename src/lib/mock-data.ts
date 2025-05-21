
import type { User, Idea, Feedback, IdeaStatus, UserRole, Milestone, ActivityLogEntry } from './types';

export const mockUsers: User[] = [
  { id: 'user-admin-01', name: 'Bharat Kadayat', email: 'admin@nexus.com', role: 'admin', password: 'password' },
  { id: 'user-mentor-01', name: 'Rupesh', email: 'mentor@nexus.com', role: 'mentor', password: 'password' },
  { id: 'user-mentor-02', name: 'Prof. Kenji Tanaka', email: 'kenji.tanaka@nexus.com', role: 'mentor', password: 'password' },
  { id: 'user-student-01', name: 'Sujit', email: 'student@nexus.com', role: 'student', password: 'password' },
  { id: 'user-student-02', name: 'Bob The Builder', email: 'bob@nexus.com', role: 'student', password: 'password' },
  { id: 'user-student-03', name: 'Charlie Brown', email: 'charlie@nexus.com', role: 'student', password: 'password' },
];

const sampleMilestones: Milestone[] = [
  { id: 'm1-sb', title: 'Market Research (SB)', status: 'Completed', dueDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(), description: "Comprehensive analysis of existing AI tutor solutions." },
  { id: 'm2-sb', title: 'Develop MVP Prototype (SB)', status: 'In Progress', dueDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(), description: "Core personalized learning path generation." },
  { id: 'm3-sb', title: 'User Testing Phase 1 (SB)', status: 'To Do', dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), description: "Gather feedback from 10 beta users." },
  { id: 'm1-es', title: 'Feasibility Study (ES)', status: 'Completed', dueDate: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(), description: "Assess computer vision accuracy for waste sorting." },
  { id: 'm2-es', title: 'Hardware Design (ES)', status: 'To Do', dueDate: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000).toISOString(), description: "Finalize smart bin schematics." },
  { id: 'm1-fp', title: 'Initial Concept (FP)', status: 'To Do' },
  { id: 'm1-cu', title: 'Community Survey (CU)', status: 'Completed', dueDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString() },
  { id: 'm2-cu', title: 'Platform Wireframes (CU)', status: 'In Progress', dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString() },
  { id: 'm1-ac', title: 'Platform Design (AC)', status: 'Completed', dueDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString() },
  { id: 'm2-ac', title: 'Vendor Onboarding Strategy (AC)', status: 'In Progress' },
];

export const mockIdeas: Idea[] = [
  {
    id: 'idea-studybuddy-ai', // Unique ID for StudyBuddy AI
    title: 'StudyBuddy AI', 
    description: 'An AI tutor that creates personalized learning paths for students based on their learning style, pace, and performance metrics. Uses machine learning to adapt in real-time.',
    studentId: 'user-student-01', // Sujit
    studentName: 'Sujit',
    status: 'Under Review', // Changed to match image
    submissionDate: new Date('2025-05-17T11:00:00.000Z').toISOString(),
    feedbackIds: ['feedback-studybuddy-ai'],
    milestones: [sampleMilestones[0], sampleMilestones[1], sampleMilestones[2]]
  },
  {
    id: 'idea-ecosort-ai', // Unique ID for EcoSort AI
    title: 'EcoSort AI', 
    description: 'A smart bin that uses computer vision to automatically sort household waste into recyclables, compost, and landfill categories with 95% accuracy.',
    studentId: 'user-student-01', // Sujit
    studentName: 'Sujit',
    status: 'Pending Review', // Changed to match image
    submissionDate: new Date('2025-05-16T10:00:00.000Z').toISOString(), 
    feedbackIds: ['feedback-ecosort-ai'],
    milestones: [sampleMilestones[3], sampleMilestones[4]]
  },
  {
    id: 'idea-foodprint',
    title: 'FoodPrint',
    description: 'An app that tracks food waste in restaurants and suggests optimized inventory ordering to reduce costs and environmental impact.',
    studentId: 'user-student-02', // Bob The Builder
    studentName: 'Bob The Builder',
    status: 'Draft', // New status
    submissionDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    feedbackIds: [],
    milestones: [sampleMilestones[5]]
  },
  {
    id: 'idea-connectu',
    title: 'ConnectU - Hyperlocal Skill Share',
    description: 'A platform connecting neighbors for skill sharing and local services. Example: gardening help for coding lessons. Focuses on community building and micro-task economy.',
    studentId: 'user-student-02', // Bob The Builder
    studentName: 'Bob The Builder',
    status: 'FeedbackProvided',
    submissionDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    feedbackIds: ['feedback-connectu'],
    milestones: [sampleMilestones[6], sampleMilestones[7]]
  },
   {
    id: 'idea-artisanconnect',
    title: 'ArtisanConnect - Marketplace for Handmade Goods',
    description: 'A niche online marketplace for artisans to sell unique handmade goods directly to consumers. Focuses on storytelling and connecting buyers with makers.',
    studentId: 'user-student-03', // Charlie Brown
    studentName: 'Charlie Brown',
    status: 'Approved',
    submissionDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // Ensure it's not "NEW" for dashboard screenshots
    feedbackIds: ['feedback-artisanconnect'],
     milestones: [sampleMilestones[8], sampleMilestones[9]]
  },
];

export const mockFeedback: Feedback[] = [
  {
    id: 'feedback-studybuddy-ai',
    ideaId: 'idea-studybuddy-ai', 
    mentorId: 'user-mentor-01', // Rupesh
    mentorName: 'Rupesh',
    comments: 'Sujit, StudyBuddy AI is a strong concept. The personalization aspect is key. Ensure you address data privacy concerns thoroughly. The technical feasibility of real-time adaptation will be challenging but rewarding if achieved.',
    feedbackDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    aiAnalysisCache: {
      summary: "AI Summary for StudyBuddy AI: A promising personalized AI tutor focusing on adaptive learning paths.",
      strengths: "Strengths: Addresses individual learning needs, potential for significant educational impact, use of ML for real-time adaptation.",
      weaknesses: "Weaknesses: Data privacy concerns, technical complexity of real-time adaptation, content creation for diverse subjects.",
      suggestions: "Suggestions: Develop a clear data privacy policy, start with a narrow subject range, focus on a robust MVP for adaptation.",
      formattedFeedback: "This is an exciting idea, Sujit! Your focus on personalized learning with AI is spot on. Key areas to focus on initially will be data privacy and the technical implementation of real-time adaptation. Perhaps start with one subject to prove the concept."
    }
  },
  {
    id: 'feedback-ecosort-ai',
    ideaId: 'idea-ecosort-ai',
    mentorId: 'user-mentor-02', // Prof. Kenji Tanaka
    mentorName: 'Prof. Kenji Tanaka',
    comments: 'Sujit, the EcoSort AI idea is innovative. Accuracy of AI sorting will be paramount. Consider the cost of the smart bin and the target consumer market carefully. Pilot testing in a controlled environment would be beneficial.',
    feedbackDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    aiAnalysisCache: {
        summary: "AI Summary for EcoSort AI: An innovative smart bin using computer vision for waste sorting.",
        strengths: "Strengths: Addresses environmental concerns, potential for high accuracy with CV, promotes recycling.",
        weaknesses: "Weaknesses: Cost of hardware, accuracy reliance on diverse waste types, user adoption curve.",
        suggestions: "Suggestions: Focus on a specific waste stream initially, explore cost-effective hardware, partner with municipalities.",
        formattedFeedback: "Your EcoSort AI concept is very timely, Sujit. Achieving high sorting accuracy across varied waste types will be crucial. Consider the unit cost carefully and how to drive adoption. A pilot program could provide valuable data."
      }
  },
  {
    id: 'feedback-connectu',
    ideaId: 'idea-connectu', 
    mentorId: 'user-mentor-01', // Rupesh
    mentorName: 'Rupesh',
    comments: 'Interesting concept, Bob! The community aspect is strong. Consider the challenges of user acquisition and ensuring trust/safety on the platform. The monetization strategy needs further clarification.',
    feedbackDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    aiAnalysisCache: {
      summary: "AI Summary for ConnectU: A promising hyperlocal skill-sharing platform with strong community potential.",
      strengths: "Strengths: Community focus, addresses local needs, potential for diverse skill exchange.",
      weaknesses: "Weaknesses: User acquisition, trust & safety mechanisms, clear monetization path needed.",
      suggestions: "Suggestions: Implement robust verification, explore freemium or commission models, pilot in a small community.",
      formattedFeedback: "This is a great start! To strengthen ConnectU, focus on building trust among users and explore clear ways the platform can generate revenue. Consider starting with a small, local pilot."
    }
  },
  {
    id: 'feedback-artisanconnect',
    ideaId: 'idea-artisanconnect', 
    mentorId: 'user-mentor-02', // Prof. Kenji Tanaka
    mentorName: 'Prof. Kenji Tanaka',
    comments: 'Charlie, the ArtisanConnect idea has potential. The "storytelling" aspect is a good differentiator. You should focus on a specific niche of handmade goods initially to gain traction. Also, detail your marketing plan.',
    feedbackDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

export let mockActivityLog: ActivityLogEntry[] = [
  { 
    id: 'activity-1', 
    type: 'user_role_changed', 
    timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(), 
    description: "User 'Bob The Builder' role changed to Student by Bharat Kadayat", 
    actorName: 'Bharat Kadayat', 
    targetName: 'Bob The Builder' 
  },
  { 
    id: 'activity-2', 
    type: 'feedback_provided', 
    timestamp: new Date(Date.now() - 60 * 60 * 1000).toISOString(), 
    description: "Rupesh provided feedback for 'ConnectU - Hyperlocal Skill Share'", 
    relatedId: 'idea-connectu', 
    actorName: 'Rupesh', 
    targetName: 'ConnectU - Hyperlocal Skill Share' 
  },
  { 
    id: 'activity-3', 
    type: 'idea_submission', 
    timestamp: new Date(Date.now() - 2 * 60 * 1000).toISOString(), 
    description: "Sujit submitted 'StudyBuddy AI'", 
    relatedId: 'idea-studybuddy-ai', 
    actorName: 'Sujit', 
    targetName: 'StudyBuddy AI' 
  },
];

// Function to add new activity and keep the log trimmed (example)
export function addActivityLogEntry(entry: Omit<ActivityLogEntry, 'id' | 'timestamp'>) {
  const newEntry: ActivityLogEntry = {
    id: `activity-${Date.now()}`,
    timestamp: new Date().toISOString(),
    ...entry,
  };
  mockActivityLog.unshift(newEntry); // Add to the beginning
  if (mockActivityLog.length > 20) { // Keep only the latest 20 activities
    mockActivityLog.pop();
  }
}

    
