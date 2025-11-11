export interface StudySession {
  id: string;
  courseName: string;
  courseIcon: string;
  duration: number; // in minutes
  date: string; // ISO string
  notes?: string;
  isCompleted: boolean;
  notificationEnabled?: boolean;
}

export interface Course {
  id: string;
  name: string;
  icon: string;
}

export interface SessionsState {
  sessions: StudySession[];
  loading: boolean;
  error: string | null;
  lastFetched: string | null;
}

export interface AIRecommendation {
  courseId: string;
  courseName: string;
  reason: string;
  priority: "high" | "medium" | "low";
}
