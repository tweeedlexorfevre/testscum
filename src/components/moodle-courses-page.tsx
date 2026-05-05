"use client";

import {
  Bell,
  ChevronDown,
  ClipboardList,
  Globe,
  Menu,
  MessageSquare,
  MoreVertical,
  Pencil,
  Phone,
  Search,
  ShieldCheck,
  Star,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { Course } from "@/types/course";

const navItems = [
  { label: "В начало", href: "/" },
  { label: "Личный кабинет", href: "/" },
  { label: "Мои курсы", href: "/" },
  { label: "Тест", href: "/mod/quiz/review.php?attempt=994&cmid=485" },
  { label: "Админка", href: "/admin/quiz" },
  { label: "Электронный кабинет", href: "/" },
] as const;

const groupItems = [
  "Все (кроме скрытых)",
  "Текущие",
  "Предстоящие",
  "Прошедшие",
  "Помеченные",
  "Скрытые",
] as const;

type DisplayMode = "card" | "list" | "summary";

interface MoodleCoursesPageProps {
  courses: Course[];
}

export function MoodleCoursesPage({ courses }: MoodleCoursesPageProps) {
  const [searchValue, setSearchValue] = useState("");
  const [displayMode, setDisplayMode] = useState<DisplayMode>("card");
  const [page, setPage] = useState(1);

  const filteredCourses = useMemo(() => {
    const query = searchValue.trim().toLowerCase();

    if (!query) {
      return courses;
    }

    return courses.filter((course) => course.fullname.toLowerCase().includes(query));
  }, [courses, searchValue]);

  const pageSize = 12;
  const totalPages = Math.max(1, Math.ceil(filteredCourses.length / pageSize));
  const visibleCourses = filteredCourses.slice((page - 1) * pageSize, page * pageSize);

  const updateSearch = (value: string) => {
    setSearchValue(value);
    setPage(1);
  };

  return (
    <div className="moodle-shell">
      <header className="moodle-navbar">
        <button className="mobile-menu" aria-label="Боковая панель">
          <Menu size={24} strokeWidth={2} />
        </button>

        <a className="brand" href="#">
          <Image src="/logo-college.png" alt="college" width={44} height={46} priority />
        </a>

        <nav className="primary-navigation" aria-label="Навигация по сайту">
          {navItems.map((item) => (
            <Link key={item.label} className={item.label === "Мои курсы" ? "active" : ""} href={item.href}>
              {item.label}
            </Link>
          ))}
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

      <aside className="drawer">
        <nav className="drawer-list" aria-label="Боковая панель">
          {navItems.map((item) => (
            <Link key={item.label} className={item.label === "Мои курсы" ? "active" : ""} href={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>

      <main className="page-area">
        <section className="page-header">
          <h1>Мои курсы</h1>
        </section>

        <section className="quick-quiz-panel" aria-label="Быстрый доступ к тесту">
          <div>
            <span className="quick-quiz-icon">
              <ClipboardList size={22} />
            </span>
            <div>
              <h2>Тест</h2>
              <p>Открыть тест без ручного ввода ссылки.</p>
            </div>
          </div>
          <div className="quick-quiz-actions">
            <Link className="quiz-primary-button" href="/mod/quiz/review.php?attempt=994&cmid=485">
              <ClipboardList size={16} />
              Пройти тест
            </Link>
            <Link className="quiz-secondary-button" href="/admin/quiz">
              <ShieldCheck size={16} />
              Админ панель
            </Link>
          </div>
        </section>

        <section className="overview-card" aria-labelledby="overview-title">
          <h2 id="overview-title">Обзор курсов</h2>
          <hr />

          <div className="course-controls" role="search" aria-label="Элементы управления обзором курса">
            <div className="dropdown-control">
              <button>
                <span>{groupItems[0]}</span>
                <ChevronDown size={14} />
              </button>
              <div className="dropdown-menu-preview">
                {groupItems.map((item) => (
                  <span key={item}>{item}</span>
                ))}
              </div>
            </div>

            <label className="search-control">
              <span>Поиск курсов</span>
              <Search size={16} />
              <input
                value={searchValue}
                onChange={(event) => updateSearch(event.target.value)}
                placeholder="Найти"
              />
              {searchValue ? (
                <button type="button" onClick={() => updateSearch("")} aria-label="Очистить поле поиска">
                  <X size={14} />
                </button>
              ) : null}
            </label>

            <div className="dropdown-control sort-control">
              <button>
                <span>Упорядочить по названию курса</span>
                <ChevronDown size={14} />
              </button>
            </div>

            <div className="dropdown-control display-control">
              <button>
                <span>{displayMode === "card" ? "Карточка" : displayMode === "list" ? "Список" : "Описание"}</span>
                <ChevronDown size={14} />
              </button>
              <div className="mode-switch">
                <button className={displayMode === "card" ? "selected" : ""} onClick={() => setDisplayMode("card")}>
                  Карточка
                </button>
                <button className={displayMode === "list" ? "selected" : ""} onClick={() => setDisplayMode("list")}>
                  Список
                </button>
                <button
                  className={displayMode === "summary" ? "selected" : ""}
                  onClick={() => setDisplayMode("summary")}
                >
                  Описание
                </button>
              </div>
            </div>
          </div>

          <div className={`courses-view ${displayMode}`}>
            {visibleCourses.map((course) => (
              <CourseCard key={course.id} course={course} displayMode={displayMode} />
            ))}
          </div>

          <div className="paging-row" aria-label="Постраничная навигация">
            <span>
              {filteredCourses.length ? (page - 1) * pageSize + 1 : 0}-
              {Math.min(page * pageSize, filteredCourses.length)} из {filteredCourses.length}
            </span>
            <div>
              {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNumber) => (
                <button
                  key={pageNumber}
                  className={pageNumber === page ? "active" : ""}
                  onClick={() => setPage(pageNumber)}
                >
                  {pageNumber}
                </button>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="moodle-footer">
        <div>
          <h3>Обратная связь</h3>
          <div className="footer-icons">
            <a href="#">
              <Globe size={18} />
            </a>
            <a href="#">
              <Phone size={18} />
            </a>
          </div>
        </div>
        <p>
          Вы зашли под именем <a href="#">Райбеков Дастан</a> (<a href="#">Выход</a>)
        </p>
        <div />
      </footer>
    </div>
  );
}

function CourseCard({ course, displayMode }: { course: Course; displayMode: DisplayMode }) {
  const isQuizCourse = course.id === 341;

  return (
    <article className="course-card">
      <Link
        className="course-image"
        href={isQuizCourse ? "/mod/quiz/review.php?attempt=994&cmid=485" : course.viewurl}
        aria-label={course.fullname}
      >
        {/* Moodle serves these as generated SVG thumbnails. */}
        <Image src={course.image} alt="" width={488} height={488} unoptimized />
      </Link>
      <div className="course-body">
        <div>
          <Link className="course-title" href={isQuizCourse ? "/mod/quiz/review.php?attempt=994&cmid=485" : course.viewurl}>
            {course.fullname}
          </Link>
          <p className="course-category">{course.category}</p>
          {isQuizCourse ? (
            <div className="course-quiz-links">
              <Link href="/mod/quiz/review.php?attempt=994&cmid=485">
                <ClipboardList size={15} />
                Тест
              </Link>
              <Link href="/admin/quiz">
                <Pencil size={15} />
                Редактировать
              </Link>
            </div>
          ) : null}
          {displayMode === "summary" ? <p className="summary-text">Сводка курса недоступна.</p> : null}
        </div>
        <button className="course-actions" aria-label="Действия курса">
          <MoreVertical size={18} />
        </button>
      </div>
      <div className="course-footer">
        <div>
          <span>Прогресс</span>
          <strong>{course.progress}%</strong>
        </div>
        <div className="progress-track">
          <span className="progress-fill" />
        </div>
        <Star size={15} />
      </div>
    </article>
  );
}
