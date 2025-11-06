// Enums
export type ExperimentType = 'health' | 'productivity' | 'learning' | 'mindfulness' | 'social' | 'other';
export type ExperimentStatus = 'active' | 'completed' | 'abandoned' | 'archived';
export type CheckInMood = 'struggling' | 'neutral' | 'good' | 'great';

// User interface
export interface User {
  id: string;
  email: string;
  name?: string;
  created: string;
  updated: string;
}

// Experiment interface
export interface Experiment {
  id: string;
  userId: string;
  type: ExperimentType;
  title: string;
  description?: string;
  durationDays: number;
  startDate: string;
  endDate: string;
  status: ExperimentStatus;
  checkIns?: CheckIn[];
  created: string;
  updated: string;
}

// CheckIn interface
export interface CheckIn {
  id: string;
  experimentId: string;
  date: string;
  note?: string;
  mood?: CheckInMood;
  completed: boolean;
  created: string;
}

// Form data types for creating experiments
export interface CreateExperimentData {
  type: ExperimentType;
  title: string;
  description?: string;
  durationDays: number;
  startDate: string;
  endDate: string;
}

// Form data types for creating check-ins
export interface CreateCheckInData {
  experimentId: string;
  date: string;
  note?: string;
  mood?: CheckInMood;
  completed: boolean;
}

// Experiment type metadata
export interface ExperimentTypeMetadata {
  type: ExperimentType;
  name: string;
  description: string;
  icon: string;
  color: string;
}

// Experiment statistics
export interface ExperimentStats {
  totalDays: number;
  completedDays: number;
  remainingDays: number;
  completionRate: number;
  currentStreak: number;
  longestStreak: number;
}
