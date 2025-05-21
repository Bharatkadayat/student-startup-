
import type { User, Idea, Feedback, IdeaStatus, UserRole, Milestone, ActivityLogEntry } from './types';

// Initialize with empty arrays, as data will come from Firebase Firestore
export const mockUsers: User[] = [];

export const mockIdeas: Idea[] = [];

export const mockFeedback: Feedback[] = [];

// Activity log is currently not tied to a persistent backend in this phase.
// If re-enabled, it would also need Firestore integration.
export let mockActivityLog: ActivityLogEntry[] = [
  // {
  //   id: 'activity-1',
  //   type: 'user_role_changed',
  //   timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
  //   description: "User 'Bob The Builder' role changed to Student by Bharat Kadayat",
  //   userName: 'Bharat Kadayat',
  //   targetName: 'Bob The Builder'
  // },
  // {
  //   id: 'activity-2',
  //   type: 'feedback_provided',
  //   timestamp: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
  //   description: "Rupesh provided feedback for 'ConnectU - Hyperlocal Skill Share'",
  //   relatedId: 'idea-connectu',
  //   userName: 'Rupesh',
  //   targetName: 'ConnectU - Hyperlocal Skill Share'
  // },
  // {
  //   id: 'activity-3',
  //   type: 'idea_submission',
  //   timestamp: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
  //   description: "Sujit submitted 'StudyBuddy AI'",
  //   relatedId: 'idea-studybuddy-ai',
  //   userName: 'Sujit',
  //   targetName: 'StudyBuddy AI'
  // },
];

// Function to add new activity (will not persist without backend)
export function addActivityLogEntry(entry: Omit<ActivityLogEntry, 'id' | 'timestamp'>) {
  // const newEntry: ActivityLogEntry = {
  //   id: `activity-${Date.now()}`,
  //   timestamp: new Date().toISOString(),
  //   ...entry,
  // };
  // mockActivityLog.unshift(newEntry); 
  // if (mockActivityLog.length > 20) { 
  //   mockActivityLog.pop();
  // }
  // console.log("New activity logged (mock):", newEntry);
}
