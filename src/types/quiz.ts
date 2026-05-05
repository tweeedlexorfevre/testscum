export interface QuizOption {
  id: string;
  text: string;
}

export interface QuizQuestion {
  id: string;
  title: string;
  text: string;
  options: QuizOption[];
  correctOptionId: string;
}

export interface QuizConfig {
  title: string;
  courseTitle: string;
  durationMinutes: number;
  questions: QuizQuestion[];
}

export interface QuizAttemptState {
  startedAt: number;
  submittedAt: number | null;
  answers: Record<string, string>;
}
