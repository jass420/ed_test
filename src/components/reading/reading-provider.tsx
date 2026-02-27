"use client";

import {
  createContext,
  useReducer,
  useCallback,
  ReactNode,
} from "react";
import {
  Difficulty,
  PassageSection,
  GeneratedQuestion,
  AnswerEvaluation,
  SectionState,
  ReadingSessionState,
} from "@/lib/types";

type Action =
  | { type: "MARK_READ"; sectionId: string }
  | { type: "SET_QUESTION"; sectionId: string; question: GeneratedQuestion }
  | { type: "SET_ANSWER"; sectionId: string; answer: string }
  | { type: "SET_EVALUATION"; sectionId: string; evaluation: AnswerEvaluation }
  | { type: "GO_TO_SECTION"; index: number }
  | { type: "COMPLETE" };

export interface ReadingContextValue {
  state: ReadingSessionState;
  markSectionRead: (sectionId: string) => void;
  setQuestion: (sectionId: string, question: GeneratedQuestion) => void;
  setUserAnswer: (sectionId: string, answer: string) => void;
  setEvaluation: (sectionId: string, evaluation: AnswerEvaluation) => void;
  goToSection: (index: number) => void;
  completeSession: () => void;
}

export const ReadingContext = createContext<ReadingContextValue | null>(null);

function reducer(state: ReadingSessionState, action: Action): ReadingSessionState {
  switch (action.type) {
    case "MARK_READ":
      return {
        ...state,
        sectionStates: state.sectionStates.map((s) =>
          s.sectionId === action.sectionId ? { ...s, isRead: true } : s
        ),
      };
    case "SET_QUESTION":
      return {
        ...state,
        sectionStates: state.sectionStates.map((s) =>
          s.sectionId === action.sectionId
            ? { ...s, question: action.question }
            : s
        ),
      };
    case "SET_ANSWER":
      return {
        ...state,
        sectionStates: state.sectionStates.map((s) =>
          s.sectionId === action.sectionId
            ? { ...s, userAnswer: action.answer }
            : s
        ),
      };
    case "SET_EVALUATION":
      return {
        ...state,
        sectionStates: state.sectionStates.map((s) =>
          s.sectionId === action.sectionId
            ? { ...s, evaluation: action.evaluation, isAnswered: true }
            : s
        ),
      };
    case "GO_TO_SECTION":
      return { ...state, currentSectionIndex: action.index };
    case "COMPLETE":
      return { ...state, isComplete: true };
    default:
      return state;
  }
}

export function ReadingProvider({
  children,
  sections,
  difficulty,
}: {
  children: ReactNode;
  sections: PassageSection[];
  difficulty: Difficulty;
}) {
  const initialSectionStates: SectionState[] = sections.map((s) => ({
    sectionId: s.id,
    isRead: false,
    question: null,
    userAnswer: "",
    evaluation: null,
    isAnswered: false,
  }));

  const [state, dispatch] = useReducer(reducer, {
    difficulty,
    sections,
    sectionStates: initialSectionStates,
    currentSectionIndex: 0,
    isComplete: false,
  });

  const markSectionRead = useCallback(
    (sectionId: string) => dispatch({ type: "MARK_READ", sectionId }),
    []
  );
  const setQuestion = useCallback(
    (sectionId: string, question: GeneratedQuestion) =>
      dispatch({ type: "SET_QUESTION", sectionId, question }),
    []
  );
  const setUserAnswer = useCallback(
    (sectionId: string, answer: string) =>
      dispatch({ type: "SET_ANSWER", sectionId, answer }),
    []
  );
  const setEvaluation = useCallback(
    (sectionId: string, evaluation: AnswerEvaluation) =>
      dispatch({ type: "SET_EVALUATION", sectionId, evaluation }),
    []
  );
  const goToSection = useCallback(
    (index: number) => dispatch({ type: "GO_TO_SECTION", index }),
    []
  );
  const completeSession = useCallback(
    () => dispatch({ type: "COMPLETE" }),
    []
  );

  return (
    <ReadingContext.Provider
      value={{
        state,
        markSectionRead,
        setQuestion,
        setUserAnswer,
        setEvaluation,
        goToSection,
        completeSession,
      }}
    >
      {children}
    </ReadingContext.Provider>
  );
}
