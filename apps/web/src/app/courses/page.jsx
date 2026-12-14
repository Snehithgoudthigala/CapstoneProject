import { useEffect, useMemo, useState } from "react";
import { ArrowRight, BookOpen, Search } from "lucide-react";
import { featuredCourses } from "@/app/utils/featured-courses";

const featuredImageByTitle = new Map(
  featuredCourses.map((course) => [course.title.toLowerCase(), course.image]),
);

function normalizeCourse(course) {
  const title = course.title || "Untitled Course";
  return {
    id: course.id,
    title,
    subtitle:
      course.subtitle ||
      course.description ||
      "Open this course to view full details and outcomes.",
    level: course.level || course.difficulty_level || "beginner",
    learners: course.learners || "New",
    image:
      course.image ||
      course.thumbnail ||
      featuredImageByTitle.get(String(title).toLowerCase()) ||
      "",
    source: course.source || "api",
  };
}

export default function CoursesPage() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");

  useEffect(() => {
    const loadCourses = async () => {
      try {
        const response = await fetch("/api/courses");
        if (!response.ok) {
          throw new Error("Failed to fetch courses");
        }

        const data = await response.json();
        const apiCourses = Array.isArray(data.courses) ? data.courses : [];

        if (apiCourses.length > 0) {
          setCourses(apiCourses.map((course) => normalizeCourse({ ...course, source: "api" })));
        } else {
          setCourses(featuredCourses.map((course) => normalizeCourse({ ...course, source: "featured" })));
        }
      } catch (err) {
        setError("Could not load courses from server. Showing featured courses.");
        setCourses(featuredCourses.map((course) => normalizeCourse({ ...course, source: "featured" })));
      } finally {
        setLoading(false);
      }
    };

    loadCourses();
  }, []);

  const filteredCourses = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return courses;
    return courses.filter((course) => {
      return (
        course.title.toLowerCase().includes(normalized) ||
        String(course.subtitle).toLowerCase().includes(normalized) ||
        String(course.level).toLowerCase().includes(normalized)
      );
    });
  }, [courses, query]);

  return (
    <div className="min-h-screen bg-[#F4F7FF] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="rounded-2xl border border-[#E2E8F4] bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <img
                src="/learnhub-logo.svg"
                alt="LearnHub"
                className="h-12 w-auto rounded-md object-contain"
              />
              <p className="font-inter text-xs font-semibold uppercase tracking-wide text-[#2F5CFF]">
                LearnHub
              </p>
              <h1 className="mt-1 font-poppins text-3xl font-bold text-[#111827]">Courses</h1>
              <p className="mt-1 font-inter text-sm text-[#64748B]">
                Explore available courses and open any card to view full details.
              </p>
            </div>
            <a
              href="/"
              className="rounded-lg border border-[#D7DEE9] px-4 py-2 font-inter text-sm text-[#334155] transition-colors hover:bg-[#F8FAFF]"
            >
              Back to Home
            </a>
          </div>

          <label className="mt-4 flex items-center gap-2 rounded-xl border border-[#D7DEE9] bg-white px-3 py-3 sm:max-w-md">
            <Search size={16} className="text-[#64748B]" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by title, level, or keyword"
              className="w-full bg-transparent font-inter text-sm text-[#111827] placeholder:text-[#94A3B8]"
            />
          </label>
        </header>

        {error && (
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 font-inter text-sm text-amber-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="mt-6 rounded-2xl border border-[#E2E8F4] bg-white p-8 text-center font-inter text-sm text-[#64748B]">
            Loading courses...
          </div>
        ) : (
          <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCourses.length > 0 ? (
              filteredCourses.map((course) => (
                <article
                  key={course.id}
                  className="rounded-2xl border border-[#DDE3EF] bg-white p-4 shadow-sm transition-transform hover:-translate-y-1"
                >
                  {course.image ? (
                    <img
                      src={course.image}
                      alt={course.title}
                      className="mb-3 h-28 w-full rounded-xl object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="mb-3 flex h-28 items-center justify-center rounded-xl bg-gradient-to-r from-[#D6E0FF] to-[#F8F1FF]">
                      <BookOpen className="text-[#2F5CFF]" size={28} />
                    </div>
                  )}
                  <h2 className="font-poppins text-lg font-semibold text-[#111827]">{course.title}</h2>
                  <p className="mt-1 line-clamp-2 font-inter text-sm text-[#6B7280]">{course.subtitle}</p>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="rounded-full bg-[#EFF6FF] px-3 py-1 font-inter text-xs text-[#1D4ED8]">
                      {String(course.level).toUpperCase()}
                    </span>
                    <span className="font-inter text-xs text-[#64748B]">{course.learners}</span>
                  </div>
                  <a
                    href={`/courses/${course.id}`}
                    className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#2F5CFF] px-4 py-2 font-inter text-sm font-semibold text-white hover:bg-[#264ADE]"
                  >
                    View details
                    <ArrowRight size={15} />
                  </a>
                </article>
              ))
            ) : (
              <div className="rounded-2xl border border-[#DDE3EF] bg-white p-8 font-inter text-sm text-[#64748B] sm:col-span-2 lg:col-span-3">
                No courses match your search.
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
