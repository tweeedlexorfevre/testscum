"use client";

import { Check, Copy, Plus, Save, Trash2, Undo2 } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  getDefaultQuizConfig,
  isQuizConfig,
  loadQuizConfig,
  saveQuizConfig,
  quizAttemptStorageKey,
  quizEditorStorageKey,
} from "@/lib/quiz-storage";
import type { QuizConfig, QuizQuestion } from "@/types/quiz";

const optionIds = ["a", "b", "c", "d", "e", "f"];

function createQuestion(index: number): QuizQuestion {
  return {
    id: `q${Date.now()}-${index}`,
    title: `Вопрос ${index}`,
    text: "",
    options: [
      { id: "a", text: "" },
      { id: "b", text: "" },
      { id: "c", text: "" },
      { id: "d", text: "" },
    ],
    correctOptionId: "a",
  };
}

function normalizeQuestionTitles(questions: QuizQuestion[]) {
  return questions.map((question, index) => ({
    ...question,
    title: `Вопрос ${index + 1}`,
  }));
}

export function QuizAdminPage() {
  const [config, setConfig] = useState<QuizConfig>(() => loadQuizConfig());
  const [importValue, setImportValue] = useState(() => JSON.stringify(loadQuizConfig(), null, 2));
  const [notice, setNotice] = useState("Изменения пока не сохранены");

  const exportValue = useMemo(() => JSON.stringify(config, null, 2), [config]);

  const updateQuestion = (questionId: string, patch: Partial<QuizQuestion>) => {
    setConfig((currentConfig) => ({
      ...currentConfig,
      questions: currentConfig.questions.map((question) =>
        question.id === questionId ? { ...question, ...patch } : question,
      ),
    }));
    setNotice("Есть несохраненные изменения");
  };

  const addQuestion = () => {
    setConfig((currentConfig) => ({
      ...currentConfig,
      questions: normalizeQuestionTitles([...currentConfig.questions, createQuestion(currentConfig.questions.length + 1)]),
    }));
    setNotice("Добавлен новый вопрос. Сохраните тест");
  };

  const removeQuestion = (questionId: string) => {
    setConfig((currentConfig) => ({
      ...currentConfig,
      questions: normalizeQuestionTitles(currentConfig.questions.filter((question) => question.id !== questionId)),
    }));
    setNotice("Вопрос удален. Сохраните тест");
  };

  const addOption = (question: QuizQuestion) => {
    const nextOptionId = optionIds.find((optionId) => !question.options.some((option) => option.id === optionId));

    if (!nextOptionId) {
      return;
    }

    updateQuestion(question.id, {
      options: [...question.options, { id: nextOptionId, text: "" }],
    });
  };

  const removeOption = (question: QuizQuestion, optionId: string) => {
    if (question.options.length <= 2) {
      return;
    }

    const options = question.options.filter((option) => option.id !== optionId);

    updateQuestion(question.id, {
      options,
      correctOptionId: question.correctOptionId === optionId ? options[0].id : question.correctOptionId,
    });
  };

  const updateOption = (question: QuizQuestion, optionId: string, text: string) => {
    updateQuestion(question.id, {
      options: question.options.map((option) => (option.id === optionId ? { ...option, text } : option)),
    });
  };

  const handleSave = () => {
    const cleanConfig: QuizConfig = {
      ...config,
      title: config.title.trim() || "Тест",
      courseTitle: config.courseTitle.trim() || "Digital College",
      durationMinutes: Math.max(1, Math.round(config.durationMinutes)),
      questions: normalizeQuestionTitles(
        config.questions.map((question) => ({
          ...question,
          text: question.text.trim(),
          options: question.options.map((option) => ({
            ...option,
            text: option.text.trim() || `Вариант ${option.id}`,
          })),
        })),
      ),
    };

    saveQuizConfig(cleanConfig);
    setConfig(cleanConfig);
    setImportValue(JSON.stringify(cleanConfig, null, 2));
    setNotice("Сохранено. Текущая попытка теста сброшена");
  };

  const handleReset = () => {
    const defaultConfig = getDefaultQuizConfig();

    window.localStorage.removeItem(quizEditorStorageKey);
    window.localStorage.removeItem(quizAttemptStorageKey);
    setConfig(defaultConfig);
    setImportValue(JSON.stringify(defaultConfig, null, 2));
    setNotice("Вернули исходный тест. Текущая попытка сброшена");
  };

  const handleImport = () => {
    try {
      const parsedConfig: unknown = JSON.parse(importValue);

      if (!isQuizConfig(parsedConfig)) {
        setNotice("JSON не похож на тест: проверьте title, courseTitle, durationMinutes и questions");
        return;
      }

      setConfig(parsedConfig);
      setNotice("JSON загружен в форму. Нажмите Сохранить");
    } catch {
      setNotice("JSON не читается. Проверьте запятые и кавычки");
    }
  };

  return (
    <main className="quiz-admin-shell">
      <header className="quiz-admin-header">
        <div>
          <p>Администрирование теста</p>
          <h1>{config.title || "Тест"}</h1>
        </div>
        <div className="quiz-admin-actions">
          <Link className="quiz-secondary-button" href="/mod/quiz/review.php?attempt=994&cmid=485">
            Открыть тест
          </Link>
          <button className="quiz-secondary-button" type="button" onClick={handleReset}>
            <Undo2 size={16} />
            Сброс
          </button>
          <button className="quiz-primary-button" type="button" onClick={handleSave}>
            <Save size={16} />
            Сохранить
          </button>
        </div>
      </header>

      <section className="quiz-admin-status">
        <Check size={17} />
        <span>{notice}</span>
      </section>

      <section className="quiz-admin-panel">
        <div className="quiz-admin-grid">
          <label>
            Название теста
            <input
              value={config.title}
              onChange={(event) => {
                setConfig((currentConfig) => ({ ...currentConfig, title: event.target.value }));
                setNotice("Есть несохраненные изменения");
              }}
            />
          </label>
          <label>
            Курс
            <input
              value={config.courseTitle}
              onChange={(event) => {
                setConfig((currentConfig) => ({ ...currentConfig, courseTitle: event.target.value }));
                setNotice("Есть несохраненные изменения");
              }}
            />
          </label>
          <label>
            Время, мин
            <input
              min={1}
              type="number"
              value={config.durationMinutes}
              onChange={(event) => {
                setConfig((currentConfig) => ({ ...currentConfig, durationMinutes: Number(event.target.value) }));
                setNotice("Есть несохраненные изменения");
              }}
            />
          </label>
        </div>
      </section>

      <section className="quiz-admin-panel">
        <div className="quiz-admin-section-title">
          <h2>Вопросы</h2>
          <button className="quiz-secondary-button" type="button" onClick={addQuestion}>
            <Plus size={16} />
            Добавить вопрос
          </button>
        </div>

        <div className="quiz-editor-list">
          {config.questions.map((question, index) => (
            <article className="quiz-editor-question" key={question.id}>
              <div className="quiz-editor-question-head">
                <h3>Вопрос {index + 1}</h3>
                <button className="quiz-icon-button" type="button" aria-label="Удалить вопрос" onClick={() => removeQuestion(question.id)}>
                  <Trash2 size={17} />
                </button>
              </div>

              <label>
                Текст вопроса
                <textarea
                  rows={3}
                  value={question.text}
                  onChange={(event) => updateQuestion(question.id, { text: event.target.value })}
                />
              </label>

              <div className="quiz-option-editor-list">
                {question.options.map((option) => (
                  <div className="quiz-option-editor" key={option.id}>
                    <label className="quiz-correct-toggle">
                      <input
                        checked={question.correctOptionId === option.id}
                        name={`correct-${question.id}`}
                        type="radio"
                        onChange={() => updateQuestion(question.id, { correctOptionId: option.id })}
                      />
                      <span>{option.id}</span>
                    </label>
                    <input
                      aria-label={`Вариант ${option.id}`}
                      value={option.text}
                      onChange={(event) => updateOption(question, option.id, event.target.value)}
                    />
                    <button
                      className="quiz-icon-button"
                      type="button"
                      aria-label="Удалить вариант"
                      disabled={question.options.length <= 2}
                      onClick={() => removeOption(question, option.id)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>

              <button className="quiz-secondary-button" type="button" disabled={question.options.length >= optionIds.length} onClick={() => addOption(question)}>
                <Plus size={16} />
                Добавить вариант
              </button>
            </article>
          ))}
        </div>
      </section>

      <section className="quiz-admin-panel quiz-json-panel">
        <div>
          <div className="quiz-admin-section-title">
            <h2>Экспорт</h2>
            <Copy size={18} />
          </div>
          <textarea readOnly rows={12} value={exportValue} />
        </div>
        <div>
          <div className="quiz-admin-section-title">
            <h2>Импорт</h2>
            <button className="quiz-secondary-button" type="button" onClick={handleImport}>
              Загрузить JSON
            </button>
          </div>
          <textarea rows={12} value={importValue} onChange={(event) => setImportValue(event.target.value)} />
        </div>
      </section>
    </main>
  );
}
