import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router";
import { BookOpen, Clock3, GraduationCap, UserRound } from "lucide-react";
import { findFeaturedCourseById } from "@/app/utils/featured-courses";

function buildFeaturedDetail(course) {
  return {
    id: course.id,
    title: course.title,
    description: course.description,
    subtitle: course.subtitle,
    image: course.image || "",
    difficulty_level: course.level,
    total_lessons: 12,
    instructor_name: "LearnHub Faculty",
    instructor_bio: "Industry mentors and project-based teaching team.",
    duration: course.duration,
    learners: course.learners,
    outcomes: course.outcomes || [],
    source: "featured",
  };
}

export default function CourseDetailsPage() {
  const { id } = useParams();
  const [course, setCourse] = useState(null);
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadCourse = async () => {
      if (!id) {
        setError("Course id is missing.");
        setLoading(false);
        return;
      }

      const featured = findFeaturedCourseById(id);
      if (featured) {
        setCourse(buildFeaturedDetail(featured));
        setMaterials([]);
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`/api/courses/${id}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data?.error || "Course not found.");
        }

        setCourse(data.course || null);
        setMaterials(Array.isArray(data.materials) ? data.materials : []);
      } catch (err) {
        setError(err?.message || "Could not load course details.");
      } finally {
        setLoading(false);
      }
    };

    loadCourse();
  }, [id]);

  const outcomes = useMemo(() => {
    if (!course) return [];
    if (Array.isArray(course.outcomes)) return course.outcomes;
    if (!course.description) return [];
    return [
      "Understand core concepts in this course",
      "Complete guided practical tasks",
      "Apply learning in project scenarios",
    ];
  }, [course]);
  const courseImage = course?.image || course?.thumbnail || "";

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F4F7FF] px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl rounded-2xl border border-[#E2E8F4] bg-white p-8 text-center font-inter text-sm text-[#64748B]">
          Loading course details...
        </div>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="min-h-screen bg-[#F4F7FF] px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl rounded-2xl border border-red-200 bg-white p-8 text-center">
          <p className="font-poppins text-xl font-semibold text-[#991B1B]">Course unavailable</p>
          <p className="mt-2 font-inter text-sm text-[#B91C1C]">{error || "Course not found."}</p>
          <a
            href="/courses"
            className="mt-4 inline-flex rounded-lg bg-[#2F5CFF] px-4 py-2 font-inter text-sm font-semibold text-white hover:bg-[#264ADE]"
          >
            Back to Courses
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F7FF] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <header className="rounded-2xl border border-[#E2E8F4] bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-inter text-xs font-semibold uppercase tracking-wide text-[#2F5CFF]">
                Course details
              </p>
              <h1 className="mt-1 font-poppins text-3xl font-bold text-[#111827]">{course.title}</h1>
              <p className="mt-3 max-w-3xl font-inter text-sm leading-6 text-[#64748B]">
                {course.description || course.subtitle || "No description available for this course yet."}
              </p>
            </div>
            <a
              href="/courses"
              className="rounded-lg border border-[#D7DEE9] px-4 py-2 font-inter text-sm text-[#334155] hover:bg-[#F8FAFF]"
            >
              Back to Courses
            </a>
          </div>

          {courseImage ? (
            <img
              src={courseImage}
              alt={course.title}
              className="mt-5 h-56 w-full rounded-2xl object-cover"
              loading="lazy"
            />
          ) : null}

          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl bg-[#EFF6FF] p-3">
              <p className="font-inter text-xs text-[#64748B]">Difficulty</p>
              <p className="mt-1 font-inter text-sm font-semibold text-[#1D4ED8]">
                {String(course.difficulty_level || "beginner").toUpperCase()}
              </p>
            </div>
            <div className="rounded-xl bg-[#FFF4E8] p-3">
              <p className="font-inter text-xs text-[#64748B]">Lessons</p>
              <p className="mt-1 font-inter text-sm font-semibold text-[#C2410C]">
                {course.total_lessons || 0}
              </p>
            </div>
            <div className="rounded-xl bg-[#EBFFF7] p-3">
              <p className="font-inter text-xs text-[#64748B]">Duration</p>
              <p className="mt-1 font-inter text-sm font-semibold text-[#0F766E]">
                {course.duration || "Self-paced"}
              </p>
            </div>
            <div className="rounded-xl bg-[#F3F4F6] p-3">
              <p className="font-inter text-xs text-[#64748B]">Learners</p>
              <p className="mt-1 font-inter text-sm font-semibold text-[#334155]">
                {course.learners || "New"}
              </p>
            </div>
          </div>
        </header>

        <section className="mt-6 grid gap-5 lg:grid-cols-3">
          <article className="rounded-2xl border border-[#E2E8F4] bg-white p-5 lg:col-span-2">
            <h2 className="font-poppins text-xl font-semibold text-[#111827]">What you will learn</h2>
            <ul className="mt-3 space-y-2">
              {outcomes.map((outcome) => (
                <li key={outcome} className="flex items-start gap-2 font-inter text-sm text-[#475569]">
                  <GraduationCap size={16} className="mt-0.5 text-[#2F5CFF]" />
                  <span>{outcome}</span>
                </li>
              ))}
            </ul>

            <h3 className="mt-6 font-poppins text-lg font-semibold text-[#111827]">Materials</h3>
            {materials.length > 0 ? (
              <ul className="mt-2 space-y-2">
                {materials.map((material) => (
                  <li
                    key={material.id}
                    className="rounded-lg border border-[#E2E8F4] bg-[#F8FAFF] px-3 py-2 font-inter text-sm text-[#475569]"
                  >
                    {material.title || material.name || "Course material"}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 rounded-lg border border-[#E2E8F4] bg-[#F8FAFF] px-3 py-2 font-inter text-sm text-[#64748B]">
                Materials will appear here as the course content is updated.
              </p>
            )}
          </article>

          <aside className="rounded-2xl border border-[#E2E8F4] bg-white p-5">
            <h2 className="font-poppins text-lg font-semibold text-[#111827]">Instructor</h2>
            <p className="mt-3 inline-flex items-center gap-2 font-inter text-sm font-semibold text-[#334155]">
              <UserRound size={16} className="text-[#2F5CFF]" />
              {course.instructor_name || "Instructor"}
            </p>
            <p className="mt-2 font-inter text-sm leading-6 text-[#64748B]">
              {course.instructor_bio || "Instructor bio is not available yet."}
            </p>

            <div className="mt-6 space-y-2">
              <a
                href="/account/signup"
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#2F5CFF] px-4 py-2 font-inter text-sm font-semibold text-white hover:bg-[#264ADE]"
              >
                <BookOpen size={15} />
                Start Learning
              </a>
              <a
                href="/account/signin"
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#D7DEE9] px-4 py-2 font-inter text-sm text-[#334155] hover:bg-[#F8FAFF]"
              >
                <Clock3 size={15} />
                Continue Later
              </a>
            </div>
          </aside>
        </section>
      </div>
    </div>
  );
}
