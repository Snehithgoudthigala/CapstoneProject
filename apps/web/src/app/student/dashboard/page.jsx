import { useEffect, useMemo, useState } from "react";
import useUser from "@/utils/useUser";
import {
  ArrowRight,
  BookOpen,
  Clock,
  GraduationCap,
  Loader2,
  LogOut,
  Search,
  TrendingUp,
} from "lucide-react";

const dashboardNav = [
  { label: "Overview", href: "#overview" },
  { label: "My Courses", href: "#my-courses" },
  { label: "Discover", href: "#discover" },
];

export default function StudentDashboard() {
  const { data: user, loading: userLoading } = useUser();
  const [profile, setProfile] = useState(null);
  const [enrollments, setEnrollments] = useState([]);
  const [availableCourses, setAvailableCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        setErrorMessage("");
        const [profileRes, enrollRes, coursesRes] = await Promise.all([
          fetch("/api/profile"),
          fetch("/api/enrollments"),
          fetch("/api/courses"),
        ]);

        if (profileRes.ok) {
          const profileData = await profileRes.json();
          if (profileData.profile?.role !== "student") {
            window.location.href = "/dashboard";
            return;
          }
          setProfile(profileData.profile);
        } else {
          setErrorMessage("Could not load your profile.");
        }

        if (enrollRes.ok) {
          const enrollData = await enrollRes.json();
          setEnrollments(enrollData.enrollments || []);
        } else {
          setErrorMessage("Could not load your enrollments.");
        }

        if (coursesRes.ok) {
          const coursesData = await coursesRes.json();
          setAvailableCourses(coursesData.courses || []);
        } else {
          setErrorMessage("Could not load course catalog.");
        }
      } catch (err) {
        console.error("Error fetching student dashboard data:", err);
        setErrorMessage("Something went wrong while loading your dashboard.");
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchData();
    }
  }, [user]);

  const handleEnroll = async (courseId) => {
    setEnrolling(courseId);
    setErrorMessage("");
    try {
      const res = await fetch("/api/enrollments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ course_id: courseId }),
      });

      if (!res.ok) {
        const data = await res.json();
        setErrorMessage(data.error || "Failed to enroll in course.");
        return;
      }

      const enrollRes = await fetch("/api/enrollments");
      if (enrollRes.ok) {
        const enrollData = await enrollRes.json();
        setEnrollments(enrollData.enrollments || []);
      }
    } catch (err) {
      console.error("Error enrolling in course:", err);
      setErrorMessage("Failed to enroll in course.");
    } finally {
      setEnrolling(null);
    }
  };

  const enrolledCourseIds = useMemo(
    () => new Set(enrollments.map((item) => String(item.course_id))),
    [enrollments],
  );

  const filteredCourses = useMemo(
    () =>
      availableCourses.filter((course) => {
        const isEnrolled = enrolledCourseIds.has(String(course.id));
        const search = searchTerm.trim().toLowerCase();
        const matchesSearch =
          !search ||
          String(course.title || "")
            .toLowerCase()
            .includes(search) ||
          String(course.description || "")
            .toLowerCase()
            .includes(search) ||
          String(course.category || "")
            .toLowerCase()
            .includes(search);
        return !isEnrolled && matchesSearch;
      }),
    [availableCourses, enrolledCourseIds, searchTerm],
  );

  const averageProgress = useMemo(() => {
    if (enrollments.length === 0) return 0;
    const totalProgress = enrollments.reduce(
      (sum, enrollment) => sum + parseFloat(enrollment.progress || 0),
      0,
    );
    return Math.round(totalProgress / enrollments.length);
  }, [enrollments]);

  const completedCourses = useMemo(
    () =>
      enrollments.filter((enrollment) => parseFloat(enrollment.progress || 0) >= 100).length,
    [enrollments],
  );

  const totalLessons = useMemo(
    () =>
      enrollments.reduce(
        (sum, enrollment) => sum + parseInt(enrollment.total_lessons || 0, 10),
        0,
      ),
    [enrollments],
  );

  if (userLoading || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#1F57D2] px-6">
        <div className="rounded-2xl border border-white/35 bg-white/95 px-6 py-8 text-center shadow-xl">
          <div className="mx-auto mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#2F5CFF] text-white">
            <BookOpen size={24} />
          </div>
          <p className="font-inter text-sm text-[#475569]">Loading student dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1F57D2] text-[#111827]">
      <div className="relative overflow-hidden">
        <div className="pointer-events-none absolute -left-20 top-36 h-72 w-72 rounded-full bg-[#D483F2]/70 blur-2xl" />
        <div className="pointer-events-none absolute -right-20 top-8 h-72 w-72 rounded-full bg-[#FF9B54]/65 blur-2xl" />
        <div className="pointer-events-none absolute left-1/2 top-[-8rem] h-72 w-72 -translate-x-1/2 rounded-full bg-[#FF6C6C]/75 blur-2xl" />

        <div className="relative mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
          <main className="rounded-[2rem] border border-white/35 bg-white/95 p-4 shadow-2xl backdrop-blur-sm sm:p-6">
            <header className="rounded-2xl border border-[#E7EBF3] bg-white px-4 py-4 sm:px-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <a href="/" className="flex items-center gap-3">
                  <img
                    src="/learning-platform-icon-v2.svg"
                    alt="LearnHub"
                    className="h-12 w-auto rounded-md object-contain"
                  />
                  <div>
                    <p className="font-poppins text-sm font-semibold text-[#0F172A]">
                      Learning Platform
                    </p>
                    <p className="font-inter text-xs text-[#64748B]">Student Dashboard</p>
                  </div>
                </a>

                <nav className="hidden items-center gap-6 md:flex">
                  {dashboardNav.map((item) => (
                    <a
                      key={item.label}
                      href={item.href}
                      className="font-inter text-sm text-[#475569] transition-colors hover:text-[#2F5CFF]"
                    >
                      {item.label}
                    </a>
                  ))}
                </nav>

                <div className="flex items-center gap-3">
                  <a
                    href="/"
                    className="rounded-full border border-[#D7DEE9] px-4 py-2 font-inter text-xs font-semibold text-[#334155] hover:bg-[#F8FAFF]"
                  >
                    Home
                  </a>
                  <a
                    href="/account/logout"
                    className="inline-flex items-center gap-2 rounded-full bg-[#F6A956] px-4 py-2 font-inter text-xs font-semibold text-[#111827] transition-colors hover:bg-[#F49A3E]"
                  >
                    <LogOut size={14} />
                    Logout
                  </a>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#EDF2FA] pt-4">
                <div>
                  <p className="font-inter text-xs text-[#64748B]">Welcome back</p>
                  <p className="font-poppins text-sm font-semibold text-[#0F172A]">
                    {profile?.full_name || user?.name || "Student"}
                  </p>
                </div>
                <p className="font-inter text-xs text-[#64748B]">{user?.email}</p>
              </div>
            </header>

            <section
              id="overview"
              className="mt-6 rounded-3xl border border-[#E8EDF6] bg-white px-4 py-6 sm:px-8"
            >
              <div className="grid items-center gap-6 lg:grid-cols-[1.3fr_1fr]">
                <div>
                  <p className="font-inter text-sm font-semibold text-[#FF5B5B]">Student Learning Hub</p>
                  <h1 className="mt-2 font-poppins text-3xl font-bold leading-tight text-[#1F2937] sm:text-5xl">
                    Track Your
                    <br />
                    Learning Journey
                  </h1>
                  <p className="mt-4 max-w-2xl font-inter text-sm leading-6 text-[#6B7280]">
                    Continue enrolled classes, monitor progress, and discover new courses that
                    match your learning goals.
                  </p>
                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <a
                      href="#my-courses"
                      className="inline-flex items-center gap-2 rounded-full bg-[#2F5CFF] px-6 py-3 font-inter text-sm font-semibold text-white shadow-md transition-colors hover:bg-[#264ADE]"
                    >
                      Continue learning
                      <ArrowRight size={16} />
                    </a>
                    <a
                      href="/courses"
                      className="inline-flex items-center gap-2 rounded-full border border-[#D8DEEA] px-6 py-3 font-inter text-sm font-medium text-[#1F2937] transition-colors hover:bg-[#F8FAFF]"
                    >
                      Browse all courses
                    </a>
                  </div>
                </div>

                <div className="rounded-2xl border border-[#E3E8F3] bg-[#F8FAFF] p-5">
                  <h2 className="font-poppins text-lg font-semibold text-[#111827]">Today at a glance</h2>
                  <div className="mt-4 space-y-3">
                    <div className="flex items-center justify-between rounded-xl border border-[#DEE6F5] bg-white px-4 py-3">
                      <span className="font-inter text-sm text-[#475569]">Enrolled Courses</span>
                      <span className="font-poppins text-lg font-bold text-[#1D4ED8]">
                        {enrollments.length}
                      </span>
                    </div>
                    <div className="flex items-center justify-between rounded-xl border border-[#DEE6F5] bg-white px-4 py-3">
                      <span className="font-inter text-sm text-[#475569]">Average Progress</span>
                      <span className="font-poppins text-lg font-bold text-[#0F766E]">
                        {averageProgress}%
                      </span>
                    </div>
                    <div className="flex items-center justify-between rounded-xl border border-[#DEE6F5] bg-white px-4 py-3">
                      <span className="font-inter text-sm text-[#475569]">Completed Courses</span>
                      <span className="font-poppins text-lg font-bold text-[#7C3AED]">
                        {completedCourses}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section className="mt-8 rounded-2xl border border-[#E5EAF4] bg-[#FAFCFF] p-5 sm:p-6">
              <div className="grid gap-4 md:grid-cols-3">
                <article className="rounded-xl border border-[#E5EAF4] bg-white p-4">
                  <div className="inline-flex rounded-lg bg-[#EDF4FF] p-2 text-[#1E40AF]">
                    <BookOpen size={18} />
                  </div>
                  <h3 className="mt-3 font-poppins text-lg font-semibold text-[#111827]">
                    Enrolled Courses
                  </h3>
                  <p className="mt-1 font-poppins text-2xl font-bold text-[#0F172A]">{enrollments.length}</p>
                </article>

                <article className="rounded-xl border border-[#E5EAF4] bg-white p-4">
                  <div className="inline-flex rounded-lg bg-[#FFF4E8] p-2 text-[#C2410C]">
                    <TrendingUp size={18} />
                  </div>
                  <h3 className="mt-3 font-poppins text-lg font-semibold text-[#111827]">
                    Learning Progress
                  </h3>
                  <p className="mt-1 font-poppins text-2xl font-bold text-[#0F172A]">{averageProgress}%</p>
                </article>

                <article className="rounded-xl border border-[#E5EAF4] bg-white p-4">
                  <div className="inline-flex rounded-lg bg-[#EBFFF7] p-2 text-[#0F766E]">
                    <GraduationCap size={18} />
                  </div>
                  <h3 className="mt-3 font-poppins text-lg font-semibold text-[#111827]">
                    Lessons Available
                  </h3>
                  <p className="mt-1 font-poppins text-2xl font-bold text-[#0F172A]">{totalLessons}</p>
                </article>
              </div>
            </section>

            <section id="my-courses" className="mt-8">
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="font-poppins text-2xl font-bold text-[#111827] sm:text-3xl">My Courses</h2>
                <a
                  href="/courses"
                  className="rounded-full border border-[#D7DEE9] px-4 py-2 font-inter text-xs font-semibold text-[#334155] hover:bg-[#F8FAFF]"
                >
                  Open catalog
                </a>
              </div>

              {enrollments.length === 0 ? (
                <div className="rounded-2xl border border-[#DDE3EF] bg-white p-10 text-center">
                  <div className="mx-auto mb-3 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#2F5CFF]">
                    <BookOpen size={22} />
                  </div>
                  <h3 className="font-poppins text-lg font-semibold text-[#0F172A]">No enrolled courses yet</h3>
                  <p className="mt-2 font-inter text-sm text-[#64748B]">
                    Start by enrolling in one of the courses from Discover section.
                  </p>
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {enrollments.map((enrollment) => {
                    const progress = Math.round(parseFloat(enrollment.progress || 0));
                    return (
                      <article
                        key={enrollment.id}
                        className="rounded-2xl border border-[#DDE3EF] bg-white p-4 shadow-sm transition-transform hover:-translate-y-1"
                      >
                        {enrollment.thumbnail ? (
                          <img
                            src={enrollment.thumbnail}
                            alt={enrollment.title}
                            className="mb-3 h-32 w-full rounded-xl object-cover"
                            loading="lazy"
                          />
                        ) : (
                          <div className="mb-3 flex h-32 items-center justify-center rounded-xl bg-gradient-to-r from-[#D6E0FF] to-[#F8F1FF]">
                            <BookOpen className="text-[#2F5CFF]" size={28} />
                          </div>
                        )}
                        <h3 className="line-clamp-2 font-poppins text-lg font-semibold text-[#111827]">
                          {enrollment.title}
                        </h3>
                        <p className="mt-1 font-inter text-sm text-[#64748B]">
                          by {enrollment.instructor_name || "Instructor"}
                        </p>

                        <div className="mt-4">
                          <div className="mb-2 flex items-center justify-between">
                            <span className="font-inter text-xs text-[#64748B]">Progress</span>
                            <span className="font-inter text-xs font-semibold text-[#2F5CFF]">{progress}%</span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-[#E8EEFF]">
                            <div
                              className="h-full rounded-full bg-[#2F5CFF] transition-all"
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                        </div>

                        <div className="mt-4 flex items-center justify-between">
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#EFF6FF] px-2.5 py-1 font-inter text-xs font-medium text-[#1D4ED8]">
                            <Clock size={12} />
                            {enrollment.total_lessons || 0} lessons
                          </span>
                          <a
                            href={`/courses/${enrollment.course_id}`}
                            className="inline-flex items-center gap-1 font-inter text-sm font-semibold text-[#2F5CFF] hover:text-[#264ADE]"
                          >
                            Continue
                            <ArrowRight size={14} />
                          </a>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>

            <section id="discover" className="mt-8 pb-2">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-poppins text-2xl font-bold text-[#111827] sm:text-3xl">
                  Discover New Courses
                </h2>
                <div className="relative w-full max-w-xs">
                  <Search
                    size={16}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]"
                  />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                    placeholder="Search by title, topic..."
                    className="w-full rounded-full border border-[#D7DEE9] bg-white py-2.5 pl-9 pr-4 font-inter text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2F5CFF] focus:outline-none"
                  />
                </div>
              </div>

              {filteredCourses.length === 0 ? (
                <div className="rounded-2xl border border-[#DDE3EF] bg-white p-10 text-center">
                  <p className="font-inter text-sm text-[#64748B]">
                    {searchTerm.trim()
                      ? "No courses found for this search."
                      : "You are enrolled in all available courses."}
                  </p>
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredCourses.map((course) => (
                    <article
                      key={course.id}
                      className="rounded-2xl border border-[#DDE3EF] bg-white p-4 shadow-sm transition-transform hover:-translate-y-1"
                    >
                      {course.thumbnail ? (
                        <img
                          src={course.thumbnail}
                          alt={course.title}
                          className="mb-3 h-28 w-full rounded-xl object-cover"
                          loading="lazy"
                        />
                      ) : (
                        <div className="mb-3 flex h-28 items-center justify-center rounded-xl bg-gradient-to-r from-[#D6E0FF] to-[#F8F1FF]">
                          <BookOpen className="text-[#2F5CFF]" size={28} />
                        </div>
                      )}

                      <div className="mb-2 flex flex-wrap gap-2">
                        {course.difficulty_level && (
                          <span className="rounded-full bg-[#EFF6FF] px-2.5 py-1 font-inter text-xs font-semibold text-[#1D4ED8]">
                            {String(course.difficulty_level).toUpperCase()}
                          </span>
                        )}
                        {course.category && (
                          <span className="rounded-full bg-[#F1F5F9] px-2.5 py-1 font-inter text-xs font-semibold text-[#475569]">
                            {course.category}
                          </span>
                        )}
                      </div>

                      <h3 className="line-clamp-2 font-poppins text-lg font-semibold text-[#111827]">
                        {course.title}
                      </h3>
                      <p className="mt-1 line-clamp-2 font-inter text-sm text-[#6B7280]">
                        {course.description || "Course description will be available soon."}
                      </p>
                      <p className="mt-2 font-inter text-xs text-[#64748B]">
                        by {course.instructor_name || "Instructor"}
                      </p>

                      <div className="mt-4 flex gap-2">
                        <a
                          href={`/courses/${course.id}`}
                          className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl border border-[#D8DEEA] px-3 py-2 font-inter text-sm font-medium text-[#1F2937] transition-colors hover:bg-[#F8FAFF]"
                        >
                          Details
                        </a>
                        <button
                          type="button"
                          onClick={() => handleEnroll(course.id)}
                          disabled={enrolling === course.id}
                          className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-[#2F5CFF] px-3 py-2 font-inter text-sm font-semibold text-white transition-colors hover:bg-[#264ADE] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {enrolling === course.id ? (
                            <>
                              <Loader2 size={14} className="animate-spin" />
                              Enrolling
                            </>
                          ) : (
                            <>
                              Enroll
                              <ArrowRight size={14} />
                            </>
                          )}
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            {errorMessage && (
              <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 font-inter text-sm text-red-600">
                {errorMessage}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
