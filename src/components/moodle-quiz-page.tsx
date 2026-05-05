"use client";

import { Bell, ChevronDown, Clock3, Flag, Menu, MessageSquare, Pencil, RotateCcw, Send } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { loadQuizConfig, quizAttemptStorageKey, quizEditorStorageKey } from "@/lib/quiz-storage";
import type { QuizAttemptState, QuizConfig, QuizQuestion } from "@/types/quiz";

const optionLetters = ["a", "b", "c", "d", "e", "f"];

function createAttempt(): QuizAttemptState {
  return {
    startedAt: Date.now(),
    submittedAt: null,
    answers: {},
  };
}

function formatTime(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function getScore(answers: Record<string, string>, questions: QuizQuestion[]) {
  return questions.reduce((score, question) => {
    return answers[question.id] === question.correctOptionId ? score + 1 : score;
  }, 0);
}

function getCorrectAnswer(question: QuizQuestion) {
  return question.options.find((option) => option.id === question.correctOptionId)?.text ?? "";
}

export function MoodleQuizPage() {
  const [quizConfig, setQuizConfig] = useState<QuizConfig>(() => loadQuizConfig());
  const [attempt, setAttempt] = useState<QuizAttemptState | null>(null);
  const [now, setNow] = useState(0);
  const durationMs = quizConfig.durationMinutes * 60 * 1000;
  const quizQuestions = quizConfig.questions;

  useEffect(() => {
    const syncQuizConfig = (event: StorageEvent) => {
      if (event.key === quizEditorStorageKey) {
        setQuizConfig(loadQuizConfig());
        setAttempt(null);
      }
    };

    window.addEventListener("storage", syncQuizConfig);

    return () => window.removeEventListener("storage", syncQuizConfig);
  }, []);

  useEffect(() => {
    if (!attempt) {
      return;
    }

    window.localStorage.setItem(quizAttemptStorageKey, JSON.stringify(attempt));
  }, [attempt]);

  useEffect(() => {
    const intervalId = window.setInterval(() => setNow(Date.now()), 1000);

    return () => window.clearInterval(intervalId);
  }, []);

  const remainingMs = attempt ? Math.max(0, attempt.startedAt + durationMs - now) : durationMs;
  const isSubmitted = Boolean(attempt?.submittedAt);
  const isExpired = Boolean(attempt && remainingMs === 0);
  const isFinished = isSubmitted || isExpired;
  const answeredCount = attempt ? Object.keys(attempt.answers).length : 0;
  const score = attempt ? getScore(attempt.answers, quizQuestions) : 0;
  const grade = quizQuestions.length ? Math.round((score / quizQuestions.length) * 100) : 0;
  const startedAtLabel = useMemo(() => {
    if (!attempt) {
      return "";
    }

    return new Intl.DateTimeFormat("ru-RU", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(attempt.startedAt));
  }, [attempt]);

  const startAttempt = useCallback(() => {
    window.localStorage.removeItem(quizAttemptStorageKey);
    setAttempt(createAttempt());
    setNow(Date.now());
  }, []);

  const resetAttempt = useCallback(() => {
    startAttempt();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [startAttempt]);

  const answerQuestion = (questionId: string, optionId: string) => {
    if (isFinished) {
      return;
    }

    setAttempt((currentAttempt) => {
      if (!currentAttempt) {
        return currentAttempt;
      }

      return {
        ...currentAttempt,
        answers: {
          ...currentAttempt.answers,
          [questionId]: optionId,
        },
      };
    });
  };

  const submitAttempt = () => {
    setAttempt((currentAttempt) => {
      if (!currentAttempt || currentAttempt.submittedAt) {
        return currentAttempt;
      }

      return {
        ...currentAttempt,
        submittedAt: Date.now(),
      };
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="moodle-shell quiz-shell">
      <header className="moodle-navbar">
        <button className="mobile-menu" aria-label="Боковая панель">
          <Menu size={24} strokeWidth={2} />
        </button>

        <Link className="brand" href="/">
          <Image src="/logo-college.png" alt="college" width={44} height={46} priority />
        </Link>

        <nav className="primary-navigation" aria-label="Навигация по сайту">
          <Link href="/">В начало</Link>
          <a href="#">Личный кабинет</a>
          <Link className="active" href="/">
            Мои курсы
          </Link>
          <a href="#">Электронный кабинет</a>
        </nav>

        <div className="user-navigation">
          <button className="nav-icon" aria-label="Уведомления">
            <Bell size={18} />
          </button>
          <button className="nav-icon" aria-label="Сообщения">
            <MessageSquare size={18} />
          </button>
          <button className="user-toggle" aria-label="Меню пользователя">
            <span>РД</span>
            <ChevronDown size={14} />
          </button>
        </div>
      </header>

      <aside className="drawer quiz-drawer">
        <nav className="drawer-list" aria-label="Навигация теста">
          <Link href="/" className="active">
            Мои курсы
          </Link>
          <a href="#">Участники</a>
          <a href="#">Оценки</a>
          <a href="#">Компетенции</a>
        </nav>
      </aside>

      <main className="page-area quiz-page">
        <div className="moodle-review-page">
          <div className="quiz-breadcrumbs">
            <Link href="/">Личный кабинет</Link>
            <span>/</span>
            <a href="#">{quizConfig.courseTitle}</a>
            <span>/</span>
            <span>{quizConfig.title}</span>
          </div>

          <div className="moodle-review-heading">
            <div>
              <h1>{quizConfig.title}</h1>
              <p>
                {attempt
                  ? `Попытка начата ${startedAtLabel}. Ограничение времени: ${quizConfig.durationMinutes} мин.`
                  : `Ограничение времени: ${quizConfig.durationMinutes} мин. Вопросов: ${quizQuestions.length}.`}
              </p>
            </div>
            <div className="moodle-heading-actions">
              <Link className="quiz-secondary-button" href="/admin/quiz">
                <Pencil size={16} />
                Админ панель
              </Link>
              {attempt ? (
                <button className="quiz-secondary-button" type="button" onClick={resetAttempt}>
                  <RotateCcw size={16} />
                  Начать заново
                </button>
              ) : null}
            </div>
          </div>

          {!attempt ? (
            <section className="moodle-attempt-start">
              <h2>Попытка теста</h2>
              <table>
                <tbody>
                  <tr>
                    <th>Ограничение времени</th>
                    <td>{quizConfig.durationMinutes} мин.</td>
                  </tr>
                  <tr>
                    <th>Вопросов</th>
                    <td>{quizQuestions.length}</td>
                  </tr>
                  <tr>
                    <th>Метод оценивания</th>
                    <td>Высшая оценка</td>
                  </tr>
                </tbody>
              </table>
              <button className="quiz-primary-button" type="button" onClick={startAttempt}>
                Начать попытку
              </button>
            </section>
          ) : (
            <>
              <div className="moodle-attempt-summary">
                <span>
                  <Clock3 size={17} />
                  Осталось времени: <strong>{formatTime(Math.ceil(remainingMs / 1000))}</strong>
                </span>
                <span>
                  Отвечено: <strong>{answeredCount} из {quizQuestions.length}</strong>
                </span>
                {isFinished ? (
                  <span>
                    Баллов: <strong>{score.toFixed(2).replace(".", ",")} из {quizQuestions.length},00 ({grade}%)</strong>
                  </span>
                ) : null}
              </div>

              {isExpired && !isSubmitted ? (
                <div className="quiz-warning">Время вышло. Ответы заблокированы, можно начать новую попытку.</div>
              ) : null}

              <div className="moodle-question-list">
                {quizQuestions.map((question, index) => (
                  <MoodleQuestionBlock
                    key={question.id}
                    attempt={attempt}
                    index={index}
                    isFinished={isFinished}
                    question={question}
                    onAnswer={answerQuestion}
                  />
                ))}
              </div>

              <div className="moodle-submit-row">
                <button className="quiz-primary-button" type="button" onClick={submitAttempt} disabled={isFinished}>
                  <Send size={16} />
                  Завершить попытку
                </button>
                <button className="quiz-secondary-button" type="button" onClick={resetAttempt}>
                  <RotateCcw size={16} />
                  Новая попытка
                </button>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

function MoodleQuestionBlock({
  attempt,
  index,
  isFinished,
  question,
  onAnswer,
}: {
  attempt: QuizAttemptState;
  index: number;
  isFinished: boolean;
  question: QuizQuestion;
  onAnswer: (questionId: string, optionId: string) => void;
}) {
  const selectedOptionId = attempt.answers[question.id];
  const isCorrect = selectedOptionId === question.correctOptionId;
  const scoreLabel = isFinished && isCorrect ? "1,00" : "0,00";
  const statusLabel = !isFinished ? "Пока нет ответа" : isCorrect ? "Верно" : "Неверно";

  return (
    <section className="moodle-question-row" id={question.id}>
      <aside className="moodle-question-status">
        <h2>Вопрос {index + 1}</h2>
        <p>{statusLabel}</p>
        <p>
          Баллов: {scoreLabel} из
          <br />
          1,00
        </p>
        <a href={`#${question.id}`}>
          <Flag size={17} />
          <span>Отметить вопрос</span>
        </a>
      </aside>

      <div className="moodle-question-content">
        <div className="moodle-answer-card">
          <p className="moodle-question-text">{question.text}</p>
          <fieldset className="moodle-options">
            <legend>{question.title}</legend>
            {question.options.map((option, optionIndex) => {
              const selected = selectedOptionId === option.id;
              const correctSelected = isFinished && selected && selectedOptionId === question.correctOptionId;

              return (
                <label key={option.id} className="moodle-option">
                  <input
                    checked={selected}
                    disabled={isFinished}
                    name={question.id}
                    type="radio"
                    value={option.id}
                    onChange={() => onAnswer(question.id, option.id)}
                  />
                  <span className="moodle-option-letter">{optionLetters[optionIndex]}.</span>
                  <span className="moodle-option-text">{option.text}</span>
                  {correctSelected ? <span className="moodle-correct-mark">✓</span> : null}
                </label>
              );
            })}
          </fieldset>
        </div>

        {isFinished ? <div className="moodle-correct-answer">Правильный ответ: {getCorrectAnswer(question)}</div> : null}
      </div>
    </section>
  );
}
