"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { sessionStore } from "@/lib/interview/storage";
import type {
  FeedbackResponse,
  InterviewQuestionItem,
  ResumeAnalysis,
} from "@/types/interview";

export interface StoredAnswer {
  questionId: string;
  questionText: string;
  transcript: string;
  durationSeconds: number;
  submittedAt: number;
  feedback: FeedbackResponse | null;
}

export interface InterviewSessionState {
  sessionId: string | null;
  jobRole: string;
  analysis: ResumeAnalysis | null;
  questions: InterviewQuestionItem[];
  currentIndex: number;
  answers: StoredAnswer[];
  status: "idle" | "loading" | "active" | "finished";
  startedAt: number | null;
  endedAt: number | null;
  preferredCategory: string | null;
  evidenceUsed: boolean;
  evidenceHighlights: string[];
}

export const INITIAL_INTERVIEW_STATE: InterviewSessionState = {
  sessionId: null,
  jobRole: "",
  analysis: null,
  questions: [],
  currentIndex: 0,
  answers: [],
  status: "idle",
  startedAt: null,
  endedAt: null,
  preferredCategory: null,
  evidenceUsed: false,
  evidenceHighlights: [],
};

export function useInterview() {
  const [state, setState] = useState<InterviewSessionState>(INITIAL_INTERVIEW_STATE);
  const [hydrated, setHydrated] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const saved = sessionStore.get<InterviewSessionState | null>(null);
    if (saved) setState({ ...INITIAL_INTERVIEW_STATE, ...saved });
    setHydrated(true);
  }, []);

  const update = useCallback(
    (
      patch:
        | Partial<InterviewSessionState>
        | ((prev: InterviewSessionState) => InterviewSessionState)
    ) => {
      setState((prev) => {
        const next = typeof patch === "function" ? patch(prev) : { ...prev, ...patch };
        sessionStore.set(next);
        return next;
      });
    },
    []
  );

  const initSession = useCallback(
    (payload: Partial<InterviewSessionState>) => {
      update({
        ...INITIAL_INTERVIEW_STATE,
        ...payload,
        status: "active",
        startedAt: Date.now(),
      });
    },
    [update]
  );

  const setQuestions = useCallback(
    (questions: InterviewQuestionItem[]) => {
      update({ questions, currentIndex: 0, status: "active" });
    },
    [update]
  );

  const addQuestion = useCallback(
    (question: InterviewQuestionItem) => {
      update((prev) => ({
        ...prev,
        questions: [...prev.questions, question],
        status: "active",
      }));
    },
    [update]
  );

  const setPreferredCategory = useCallback(
    (preferredCategory: string | null) => {
      update({ preferredCategory });
    },
    [update]
  );

  const currentQuestion = state.questions[state.currentIndex] ?? null;

  const submitAnswer = useCallback(
    (questionId: string, questionText: string, transcript: string, durationSeconds: number) => {
      update((prev) => ({
        ...prev,
        answers: [
          ...prev.answers,
          {
            questionId,
            questionText,
            transcript,
            durationSeconds,
            submittedAt: Date.now(),
            feedback: null,
          },
        ],
      }));
    },
    [update]
  );

  const setFeedback = useCallback(
    (questionId: string, feedback: FeedbackResponse) => {
      update((prev) => ({
        ...prev,
        answers: prev.answers.map((a) =>
          a.questionId === questionId ? { ...a, feedback } : a
        ),
      }));
    },
    [update]
  );

  const goToQuestion = useCallback(
    (index: number) => {
      update((prev) => ({
        ...prev,
        currentIndex: Math.max(0, Math.min(index, prev.questions.length - 1)),
      }));
    },
    [update]
  );

  const nextQuestion = useCallback(() => {
    update((prev) => ({
      ...prev,
      currentIndex: Math.min(prev.currentIndex + 1, Math.max(prev.questions.length - 1, 0)),
    }));
  }, [update]);

  const prevQuestion = useCallback(() => {
    update((prev) => ({
      ...prev,
      currentIndex: Math.max(prev.currentIndex - 1, 0),
    }));
  }, [update]);

  const finishSession = useCallback(() => {
    update({ status: "finished", endedAt: Date.now() });
  }, [update]);

  const resetSession = useCallback(() => {
    sessionStore.clear();
    setState(INITIAL_INTERVIEW_STATE);
    setElapsed(0);
  }, []);

  const startTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    setElapsed(0);
    timerRef.current = setInterval(() => setElapsed((e) => e + 1), 1000);
  }, []);

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => () => stopTimer(), [stopTimer]);

  return {
    ...state,
    hydrated,
    currentQuestion,
    isLastQuestion: state.currentIndex >= state.questions.length - 1,
    elapsed,
    initSession,
    setQuestions,
    addQuestion,
    setPreferredCategory,
    submitAnswer,
    setFeedback,
    goToQuestion,
    nextQuestion,
    prevQuestion,
    finishSession,
    resetSession,
    startTimer,
    stopTimer,
    update,
  };
}
