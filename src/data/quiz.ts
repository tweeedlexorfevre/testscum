import type { QuizQuestion } from "@/types/quiz";

export const quizTitle = "Тест";
export const quizCourseTitle = "Digital College";
export const quizDurationMinutes = 40;

export const quizQuestions: QuizQuestion[] = [
  {
    id: "q1",
    title: "Вопрос 1",
    text: "for i in range(3): print(i) нәтижесінде аламыз",
    options: [
      { id: "a", text: "1 2 3" },
      { id: "b", text: "1 2" },
      { id: "c", text: "0 1 2" },
      { id: "d", text: "0 1 2 3" },
    ],
    correctOptionId: "c",
  },
  {
    id: "q2",
    title: "Вопрос 2",
    text: "Код нәтижесі болады set([1, 2, 2, 3])",
    options: [
      { id: "a", text: "(1, 2, 3)" },
      { id: "b", text: "set([1, 2, 2, 3])" },
      { id: "c", text: "[1, 2, 2, 3]" },
      { id: "d", text: "{1, 2, 3}" },
    ],
    correctOptionId: "d",
  },
  {
    id: "q3",
    title: "Вопрос 3",
    text: "d[key] арқылы сөздікте жоқ кілтке қатынасу кезінде пайда болады",
    options: [
      { id: "a", text: "Бос жол қайтарады" },
      { id: "b", text: "None қайтарады" },
      { id: "c", text: "Қате болады" },
      { id: "d", text: "0 болады" },
    ],
    correctOptionId: "c",
  },
  {
    id: "q4",
    title: "Вопрос 4",
    text: "Жиынтықта clear() әдісі не үшін қолданылады",
    options: [
      { id: "a", text: "Барлық элементтерді жою үшін" },
      { id: "b", text: "Жаңа элемент қосу үшін" },
      { id: "c", text: "Элементтерді сұрыптау үшін" },
      { id: "d", text: "Көшірме жасау үшін" },
    ],
    correctOptionId: "a",
  },
  {
    id: "q5",
    title: "Вопрос 5",
    text: "Python тілінде тізімнің бірінші элементінің индексі қандай",
    options: [
      { id: "a", text: "0" },
      { id: "b", text: "1" },
      { id: "c", text: "-1" },
      { id: "d", text: "index" },
    ],
    correctOptionId: "a",
  },
  {
    id: "q6",
    title: "Вопрос 6",
    text: "len([10, 20, 30]) нәтижесі қандай",
    options: [
      { id: "a", text: "2" },
      { id: "b", text: "3" },
      { id: "c", text: "30" },
      { id: "d", text: "[10, 20, 30]" },
    ],
    correctOptionId: "b",
  },
  {
    id: "q7",
    title: "Вопрос 7",
    text: "Сөздікте мәнді кілт арқылы алу үшін қандай әдіс жиі қолданылады",
    options: [
      { id: "a", text: "append()" },
      { id: "b", text: "get()" },
      { id: "c", text: "sort()" },
      { id: "d", text: "split()" },
    ],
    correctOptionId: "b",
  },
  {
    id: "q8",
    title: "Вопрос 8",
    text: "Python тілінде түсініктеме қай символдан басталады",
    options: [
      { id: "a", text: "//" },
      { id: "b", text: "/*" },
      { id: "c", text: "#" },
      { id: "d", text: "--" },
    ],
    correctOptionId: "c",
  },
];
