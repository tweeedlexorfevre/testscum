# Testscum

Next.js сайт для прохождения тестов в стиле Moodle/Digital College.

## Что есть

- Главная страница с курсами и быстрым входом в тест.
- Страница прохождения теста: `/mod/quiz/review.php?attempt=994&cmid=485`.
- Админ-панель для редактирования вопросов: `/admin/quiz`.
- Добавление, удаление и изменение вопросов.
- Выбор правильного ответа.
- Импорт и экспорт теста через JSON.

## Запуск

```bash
npm install
npm run dev
```

Открой:

```text
http://localhost:3000
```

## Проверки

```bash
npm run lint
npm run typecheck
npm run build
```
