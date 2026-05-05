import { quizCourseTitle, quizDurationMinutes, quizQuestions, quizTitle } from "@/data/quiz";
import type { QuizConfig, QuizOption, QuizQuestion } from "@/types/quiz";

export const quizAttemptStorageKey = "digital-college-quiz-485-attempt";
export const quizEditorStorageKey = "digital-college-quiz-485-editor";

export function getDefaultQuizConfig(): QuizConfig {
  return {
    title: quizTitle,
    courseTitle: quizCourseTitle,
    durationMinutes: quizDurationMinutes,
    questions: quizQuestions.map((question) => ({
      ...question,
      options: question.options.map((option) => ({ ...option })),
    })),
  };
}

export function loadQuizConfig(): QuizConfig {
  if (typeof window === "undefined") {
    return getDefaultQuizConfig();
  }

  const savedConfig = window.localStorage.getItem(quizEditorStorageKey);

  if (!savedConfig) {
    return getDefaultQuizConfig();
  }

  try {
    const parsedConfig: unknown = JSON.parse(savedConfig);

    if (isQuizConfig(parsedConfig)) {
      return parsedConfig;
    }
  } catch {
    return getDefaultQuizConfig();
  }

  return getDefaultQuizConfig();
}

export function saveQuizConfig(config: QuizConfig) {
  window.localStorage.setItem(quizEditorStorageKey, JSON.stringify(config));
  window.localStorage.removeItem(quizAttemptStorageKey);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isQuizOption(value: unknown): value is QuizOption {
  return isRecord(value) && typeof value.id === "string" && typeof value.text === "string";
}

function isQuizQuestion(value: unknown): value is QuizQuestion {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.title === "string" &&
    typeof value.text === "string" &&
    Array.isArray(value.options) &&
    value.options.every(isQuizOption) &&
    typeof value.correctOptionId === "string"
  );
}

export function isQuizConfig(value: unknown): value is QuizConfig {
  return (
    isRecord(value) &&
    typeof value.title === "string" &&
    typeof value.courseTitle === "string" &&
    typeof value.durationMinutes === "number" &&
    Number.isFinite(value.durationMinutes) &&
    Array.isArray(value.questions) &&
    value.questions.every(isQuizQuestion)
  );
}
