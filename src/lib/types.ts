export type Difficulty = "beginner" | "intermediate" | "advanced";

export interface PassageSection {
  id: string;
  title: string;
  content: string;
  order: number;
}

export interface GeneratedQuestion {
  id: string;
  sectionId: string;
  questionText: string;
  referenceExcerpt: string;
  referenceAnswer: string; // Hidden model answer for live similarity matching
  difficulty: Difficulty;
}

export interface AnswerEvaluation {
  isCorrect: boolean;
  score: number;
  feedback: string;
  correctAnswer: string;
  passageReference: string;
  encouragement: string;
}

export interface SectionState {
  sectionId: string;
  isRead: boolean;
  question: GeneratedQuestion | null;
  userAnswer: string;
  evaluation: AnswerEvaluation | null;
  isAnswered: boolean;
}

export interface ReadingSessionState {
  difficulty: Difficulty;
  sections: PassageSection[];
  sectionStates: SectionState[];
  currentSectionIndex: number;
  isComplete: boolean;
}
