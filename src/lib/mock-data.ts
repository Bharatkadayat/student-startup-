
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
  { id: 'm1', title: 'Market Research', status: 'Completed', dueDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString() },
  { id: 'm2', title: 'Develop MVP Prototype', status: 'In Progress', dueDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString() },
  { id: 'm3', title: 'User Testing Phase 1', status: 'To Do', dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() },
];

export const mockIdeas: Idea[] = [
  {
    id: 'idea-studybuddy',
    title: 'StudyBuddy AI', 
    description: 'An AI tutor that creates personalized learning paths for students based on their learning style, pace, and performance metrics. Uses machine learning to adapt in real-time.',
    studentId: 'user-student-01', // Sujit
    studentName: 'Sujit',
    status: 'Under Review',
    submissionDate: new Date('2025-05-17T11:00:00.000Z').toISOString(),
    feedbackIds: ['feedback-studybuddy'],
    milestones: [
        { ...sampleMilestones[0] },
        { ...sampleMilestones[1] },
        { ...sampleMilestones[2] },
    ]
  },
  {
    id: 'idea-ecosort',
    title: 'EcoSort AI', 
    description: 'A smart bin that uses computer vision to automatically sort household waste into recyclables, compost, and landfill categories with 95% accuracy.',
    studentId: 'user-student-01', // Sujit
    studentName: 'Sujit',
    status: 'Pending Review',
    submissionDate: new Date('2025-05-16T10:00:00.000Z').toISOString(), 
    feedbackIds: ['feedback-ecosort'],
    milestones: [
        { ...sampleMilestones[0] },
        { ...sampleMilestones[1], status: 'To Do' },
    ]
  },
  {
    id: 'idea-foodprint',
    title: 'FoodPrint',
    description: 'An app that tracks food waste in restaurants and suggests optimized inventory ordering to reduce costs and environmental impact.',
    studentId: 'user-student-02', // Bob
    studentName: 'Bob The Builder',
    status: 'Draft',
    submissionDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    feedbackIds: [],
  },
  {
    id: 'idea-connectu',
    title: 'ConnectU - Hyperlocal Skill Share',
    description: 'A platform connecting neighbors for skill sharing and local services. Example: gardening help for coding lessons. Focuses on community building and micro-task economy.',
    studentId: 'user-student-02', // Bob
    studentName: 'Bob The Builder',
    status: 'FeedbackProvided',
    submissionDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    feedbackIds: ['feedback-connectu'],
    milestones: sampleMilestones.map(m => ({...m}))
  },
   {
    id: 'idea-artisanconnect',
    title: 'ArtisanConnect - Marketplace for Handmade Goods',
    description: 'A niche online marketplace for artisans to sell unique handmade goods directly to consumers. Focuses on storytelling and connecting buyers with makers.',
    studentId: 'user-student-03', // Charlie
    studentName: 'Charlie Brown',
    status: 'Approved',
    submissionDate: new Date().toISOString(),
    feedbackIds: ['feedback-artisanconnect'],
     milestones: [
        { id: 'm1-art', title: 'Platform Design', status: 'Completed', dueDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString() },
        { id: 'm2-art', title: 'Vendor Onboarding Strategy', status: 'In Progress' },
    ]
  },
];

export const mockFeedback: Feedback[] = [
  {
    id: 'feedback-studybuddy',
    ideaId: 'idea-studybuddy', 
    mentorId: 'user-mentor-01', // Rupesh
    mentorName: 'Rupesh',
    comments: 'Sujit, StudyBuddy AI is a strong concept. The personalization aspect is key. Ensure you address data privacy concerns thoroughly. The technical feasibility of real-time adaptation will be challenging but rewarding if achieved.',
    feedbackDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'feedback-ecosort',
    ideaId: 'idea-ecosort',
    mentorId: 'user-mentor-02', // Prof. Tanaka
    mentorName: 'Prof. Kenji Tanaka',
    comments: 'Sujit, the EcoSort AI idea is innovative. Accuracy of AI sorting will be paramount. Consider the cost of the smart bin and the target consumer market carefully. Pilot testing in a controlled environment would be beneficial.',
    feedbackDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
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
    description: "User 'Jane Doe' role changed to Mentor by Bharat Kadayat", 
    actorName: 'Bharat Kadayat', 
    targetName: 'Jane Doe' 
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
    relatedId: 'idea-studybuddy', 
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

    