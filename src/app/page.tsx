import { MoodleCoursesPage } from "@/components/moodle-courses-page";
import courses from "@/data/courses.json";
import type { Course } from "@/types/course";

export default function Home() {
  return <MoodleCoursesPage courses={courses as Course[]} />;
}
