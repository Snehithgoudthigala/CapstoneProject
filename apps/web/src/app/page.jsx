import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  BarChart3,
  Bot,
  BookOpen,
  CirclePlay,
  GraduationCap,
  Loader2,
  Send,
  ShieldCheck,
  User,
} from "lucide-react";
import { featuredCourses } from "@/app/utils/featured-courses";

const navItems = [
  { label: "Home", href: "/" },
  { label: "About", href: "#about" },
  { label: "Courses", href: "#courses" },
  { label: "Instructors", href: "#instructors" },
];

const roleMeta = {
  student: {
    headline: "Learn at your speed with structured classes, tasks, and progress tracking.",
    buttonText: "Join as Student",
    ctaPath: "/account/signup",
    statLabel: "Active Learners",
    statValue: "4,200+",
  },
  instructor: {
    headline: "Create engaging lessons, publish courses, and track student outcomes.",
    buttonText: "Join as Instructor",
    ctaPath: "/account/signup",
    statLabel: "Instructor Tools",
    statValue: "26 Modules",
  },
  admin: {
    headline: "Control users, permissions, and platform quality from one dashboard.",
    buttonText: "Admin Sign In",
    ctaPath: "/account/signin",
    statLabel: "System Uptime",
    statValue: "99.9%",
  },
};

const highlights = [
  {
    title: "Structured Learning Paths",
    text: "Clear roadmap from beginner to advanced for each role.",
    icon: GraduationCap,
    tone: "bg-[#EDF4FF] text-[#1E40AF]",
  },
  {
    title: "Assignment Analytics",
    text: "Track submissions, engagement, and completion trends.",
    icon: BarChart3,
    tone: "bg-[#FFF4E8] text-[#C2410C]",
  },
  {
    title: "Role Based Access",
    text: "Secure access for students, instructors, and admins.",
    icon: ShieldCheck,
    tone: "bg-[#EBFFF7] text-[#0F766E]",
  },
];

function PersonCard({
  title,
  subtitle,
  tone,
  metricLabel,
  metricValue,
  description,
  actionLabel,
  actionPath,
  isActive,
  onClick,
}) {
  return (
    <div className="w-full">
      <button
        type="button"
        onClick={onClick}
        className={`w-full rounded-[2rem] border p-3 text-left shadow-lg transition-all duration-200 ${
          isActive ? "border-[#2F5CFF] ring-2 ring-[#D6E4FF]" : "border-[#F6A956]"
        }`}
      >
        <div className={`flex aspect-[3/4] items-center justify-center rounded-[1.5rem] ${tone}`}>
          <div className="text-center">
            <p className="font-poppins text-base font-bold text-white">{title}</p>
            <p className="font-inter text-xs text-white/90">{subtitle}</p>
          </div>
        </div>
      </button>
      <div
        className={`mt-2 overflow-hidden rounded-xl border border-[#E3E8F3] bg-white px-3 py-2 transition-all ${
          isActive ? "max-h-40 opacity-100" : "max-h-0 opacity-0 border-transparent p-0"
        }`}
      >
        <p className="font-inter text-xs text-[#64748B]">{metricLabel}</p>
        <p className="font-poppins text-sm font-semibold text-[#111827]">{metricValue}</p>
        <p className="mt-1 font-inter text-xs text-[#475569]">{description}</p>
        <a
          href={actionPath}
          className="mt-2 inline-flex items-center gap-1 font-inter text-xs font-semibold text-[#2F5CFF] hover:text-[#264ADE]"
        >
          {actionLabel} <ArrowRight size={12} />
        </a>
      </div>
    </div>
  );
}

export default function HomePage() {
  const [activeRole, setActiveRole] = useState("student");
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState([
    {
      id: "welcome-assistant",
      role: "assistant",
      text: "Hi, I am your LearnHub help bot. Tell me what issue you are facing and I will guide you step by step.",
      suggestions: [
        { label: "I cannot sign up", path: "/account/signup" },
        { label: "I cannot sign in", path: "/account/signin" },
        { label: "Open Courses", path: "/courses" },
      ],
    },
  ]);
  const [helpError, setHelpError] = useState("");
  const [isHelping, setIsHelping] = useState(false);
  const chatEndRef = useRef(null);

  const current = useMemo(() => roleMeta[activeRole], [activeRole]);
  const courseCards = useMemo(() => featuredCourses.slice(0, 6), []);

  const quickHelpPrompts = [
    "I cannot sign up",
    "After login I cannot see my courses",
    "I am instructor but cannot create course",
    "I see internal server error 500",
  ];

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [chatMessages, isHelping]);

  const askHelpAgent = async (query) => {
    const cleanQuery = query.trim();
    if (!cleanQuery) return;

    setIsHelping(true);
    setHelpError("");
    const userMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      text: cleanQuery,
      suggestions: [],
    };
    const nextMessages = [...chatMessages, userMessage];
    setChatMessages(nextMessages);
    setChatInput("");

    try {
      const response = await fetch("/api/ai-help", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: cleanQuery,
          history: nextMessages.map((message) => ({
            role: message.role,
            content: message.text,
          })),
        }),
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload?.error || "Help request failed");
      }

      setChatMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          text: payload?.result?.answer || "I could not generate a detailed answer.",
          suggestions: payload?.result?.suggestions || [],
        },
      ]);
    } catch (err) {
      const message = err?.message || "Could not get help right now.";
      setHelpError(message);
      setChatMessages((prev) => [
        ...prev,
        {
          id: `assistant-error-${Date.now()}`,
          role: "assistant",
          text: `I hit an issue while processing your request. ${message}`,
          suggestions: [],
        },
      ]);
    } finally {
      setIsHelping(false);
    }
  };

  const onHelpSubmit = async (event) => {
    event.preventDefault();
    await askHelpAgent(chatInput);
  };

  return (
    <div className="min-h-screen bg-[#1F57D2] text-[#111827]">
      <div className="relative overflow-hidden">
        <div className="pointer-events-none absolute -left-20 top-40 h-72 w-72 rounded-full bg-[#D483F2]/70 blur-2xl" />
        <div className="pointer-events-none absolute -right-20 top-10 h-72 w-72 rounded-full bg-[#FF9B54]/65 blur-2xl" />
        <div className="pointer-events-none absolute left-1/2 top-[-8rem] h-72 w-72 -translate-x-1/2 rounded-full bg-[#FF6C6C]/75 blur-2xl" />

        <div className="relative mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
          <main className="rounded-[2rem] border border-white/35 bg-white/95 p-4 shadow-2xl backdrop-blur-sm sm:p-6">
            <header className="rounded-2xl border border-[#E7EBF3] bg-white px-4 py-4 sm:px-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <a href="/" className="flex items-center gap-2">
                  <img
                    src="/learnhub-home-logo-v2.svg"
                    alt="LearnHub"
                    className="h-14 w-auto rounded-md object-contain"
                  />
                </a>

                <nav className="hidden items-center gap-6 md:flex">
                  {navItems.map((item) => (
                    <a
                      key={item.label}
                      href={item.href}
                      className="font-inter text-sm text-[#4B5563] transition-colors hover:text-[#2F5CFF]"
                    >
                      {item.label}
                    </a>
                  ))}
                </nav>

                <a
                  href="/account/signup"
                  className="rounded-full bg-[#F6A956] px-4 py-2 font-inter text-xs font-semibold text-[#111827] transition-colors hover:bg-[#F49A3E]"
                >
                  Sign up / Create account
                </a>
              </div>

              <div className="mt-4 flex flex-wrap gap-2 md:hidden">
                {navItems.map((item) => (
                  <a
                    key={`mobile-${item.label}`}
                    href={item.href}
                    className="rounded-full bg-[#EEF2FF] px-3 py-1.5 font-inter text-xs font-medium text-[#334155]"
                  >
                    {item.label}
                  </a>
                ))}
              </div>
            </header>

            <section
              id="instructors"
              className="relative mt-6 rounded-3xl border border-[#E8EDF6] bg-white px-4 py-6 sm:px-8"
            >
              <div className="grid items-center gap-6 lg:grid-cols-[1fr_1.2fr_1fr]">
                <div className="mx-auto w-full max-w-[220px]">
                  <PersonCard
                    title="Student"
                    subtitle="Live classes"
                    tone="bg-gradient-to-b from-[#B6A1E8] to-[#8F95D9]"
                    metricLabel="Live Now"
                    metricValue="12 classes running"
                    description="Join ongoing sessions, chat with mentors, and track attendance in real time."
                    actionLabel="Explore live classes"
                    actionPath="/courses"
                    isActive={activeRole === "student"}
                    onClick={() => setActiveRole("student")}
                  />
                </div>

                <div className="text-center">
                  <p className="font-inter text-sm font-semibold text-[#FF5B5B]">Learn From Today</p>
                  <h1 className="mt-2 font-poppins text-3xl font-bold leading-tight text-[#1F2937] sm:text-5xl">
                    Best Academic
                    <br />
                    Online Learning
                    <br />
                    Platform
                  </h1>
                  <p className="mx-auto mt-4 max-w-lg font-inter text-sm leading-6 text-[#6B7280]">
                    LearnHub gives students, instructors, and admins one connected experience for
                    learning, teaching, and platform management.
                  </p>

                  <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                    {Object.keys(roleMeta).map((role) => (
                      <button
                        key={role}
                        type="button"
                        onClick={() => setActiveRole(role)}
                        className={`rounded-full px-4 py-2 font-inter text-xs font-semibold transition-colors ${
                          activeRole === role
                            ? "bg-[#2F5CFF] text-white"
                            : "bg-[#EEF2FF] text-[#334155] hover:bg-[#DCE6FF]"
                        }`}
                      >
                        {role[0].toUpperCase() + role.slice(1)}
                      </button>
                    ))}
                  </div>

                  <p className="mx-auto mt-4 max-w-xl font-inter text-sm text-[#4B5563]">
                    {current.headline}
                  </p>

                  <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                    <a
                      href={current.ctaPath}
                      className="inline-flex items-center gap-2 rounded-full bg-[#2F5CFF] px-6 py-3 font-inter text-sm font-semibold text-white shadow-md transition-colors hover:bg-[#264ADE]"
                    >
                      {current.buttonText}
                      <ArrowRight size={16} />
                    </a>
                    <a
                      href="/dashboard"
                      className="inline-flex items-center gap-2 rounded-full border border-[#D8DEEA] px-6 py-3 font-inter text-sm font-medium text-[#1F2937] transition-colors hover:bg-[#F8FAFF]"
                    >
                      <CirclePlay size={16} />
                      View Dashboard
                    </a>
                  </div>
                </div>

                <div className="mx-auto w-full max-w-[220px]">
                  <PersonCard
                    title="Instructor"
                    subtitle="Course builder"
                    tone="bg-gradient-to-b from-[#2F5CFF] to-[#1E3A8A]"
                    metricLabel="Teaching Studio"
                    metricValue="8 drafts, 4 live courses"
                    description="Create lessons, upload materials, and publish cohorts with progress analytics."
                    actionLabel="Open instructor tools"
                    actionPath="/instructor/dashboard"
                    isActive={activeRole === "instructor"}
                    onClick={() => setActiveRole("instructor")}
                  />
                </div>
              </div>
            </section>

            <section id="about" className="mt-8 rounded-2xl border border-[#E5EAF4] bg-[#FAFCFF] p-5 sm:p-6">
              <div className="grid gap-4 md:grid-cols-3">
                {highlights.map((item) => {
                  const Icon = item.icon;
                  return (
                    <article key={item.title} className="rounded-xl border border-[#E5EAF4] bg-white p-4">
                      <div className={`inline-flex rounded-lg p-2 ${item.tone}`}>
                        <Icon size={18} />
                      </div>
                      <h3 className="mt-3 font-poppins text-lg font-semibold text-[#111827]">{item.title}</h3>
                      <p className="mt-1 font-inter text-sm text-[#64748B]">{item.text}</p>
                    </article>
                  );
                })}
              </div>
            </section>

            <section id="courses" className="mt-8 pb-2">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-poppins text-2xl font-bold text-[#111827] sm:text-3xl">
                  Browse Our Best Courses
                </h2>
                <div className="flex items-center gap-2">
                  <div className="rounded-full bg-[#EEF2FF] px-4 py-2 font-inter text-xs font-semibold text-[#2F5CFF]">
                    {current.statLabel}: {current.statValue}
                  </div>
                  <a
                    href="/courses"
                    className="rounded-full border border-[#D7DEE9] px-4 py-2 font-inter text-xs font-semibold text-[#334155] hover:bg-[#F8FAFF]"
                  >
                    View all courses
                  </a>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {courseCards.map((course) => (
                  <a
                    key={course.id}
                    href={`/courses/${course.id}`}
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
                    <h3 className="font-poppins text-lg font-semibold text-[#111827]">{course.title}</h3>
                    <p className="mt-1 font-inter text-sm text-[#6B7280]">{course.subtitle}</p>
                    <div className="mt-4 flex items-center justify-between">
                      <span className="rounded-full bg-[#EFF6FF] px-3 py-1 font-inter text-xs text-[#1D4ED8]">
                        {String(course.level).toUpperCase()}
                      </span>
                      <span className="font-inter text-xs text-[#64748B]">{course.learners}</span>
                    </div>
                    <span className="mt-4 inline-flex items-center gap-2 font-inter text-sm font-semibold text-[#2F5CFF]">
                      Learn details <ArrowRight size={14} />
                    </span>
                  </a>
                ))}
              </div>
            </section>

            <section className="mt-8 rounded-2xl border border-[#DCE4F4] bg-white p-5 sm:p-6">
              <div>
                <p className="inline-flex items-center gap-1 rounded-full bg-[#EEF2FF] px-3 py-1 font-inter text-xs font-semibold text-[#2F5CFF]">
                  <Bot size={14} />
                  Help Bot
                </p>
                <h2 className="mt-2 font-poppins text-2xl font-bold text-[#111827]">
                  Chat with support bot
                </h2>
                <p className="mt-1 font-inter text-sm text-[#64748B]">
                  Explain your issue and get instant troubleshooting steps with relevant quick links.
                </p>
              </div>

              <div className="mt-4 rounded-2xl border border-[#D7DEE9] bg-[#F8FAFF] p-3 sm:p-4">
                <div className="max-h-80 space-y-3 overflow-y-auto pr-1">
                  {chatMessages.map((message) => {
                    const isUser = message.role === "user";
                    return (
                      <div
                        key={message.id}
                        className={`flex items-start gap-2 ${isUser ? "justify-end" : "justify-start"}`}
                      >
                        {!isUser && (
                          <span className="mt-1 rounded-full bg-[#DBE9FF] p-1.5 text-[#2F5CFF]">
                            <Bot size={14} />
                          </span>
                        )}
                        <div
                          className={`max-w-[85%] rounded-xl px-3 py-2 ${
                            isUser
                              ? "bg-[#2F5CFF] text-white"
                              : "border border-[#DCE4F4] bg-white text-[#334155]"
                          }`}
                        >
                          <p className="font-inter text-sm leading-6">{message.text}</p>
                          {Array.isArray(message.suggestions) && message.suggestions.length > 0 && !isUser && (
                            <div className="mt-2 flex flex-wrap gap-2">
                              {message.suggestions.map((item) => (
                                <a
                                  key={`${message.id}-${item.label}-${item.path}`}
                                  href={item.path}
                                  className="rounded-lg bg-[#2F5CFF] px-2.5 py-1.5 font-inter text-xs font-semibold text-white hover:bg-[#264ADE]"
                                >
                                  {item.label}
                                </a>
                              ))}
                            </div>
                          )}
                        </div>
                        {isUser && (
                          <span className="mt-1 rounded-full bg-[#DBE9FF] p-1.5 text-[#2F5CFF]">
                            <User size={14} />
                          </span>
                        )}
                      </div>
                    );
                  })}

                  {isHelping && (
                    <div className="flex items-start gap-2">
                      <span className="mt-1 rounded-full bg-[#DBE9FF] p-1.5 text-[#2F5CFF]">
                        <Bot size={14} />
                      </span>
                      <div className="inline-flex items-center gap-2 rounded-xl border border-[#DCE4F4] bg-white px-3 py-2 font-inter text-sm text-[#64748B]">
                        <Loader2 size={14} className="animate-spin" />
                        Bot is typing...
                      </div>
                    </div>
                  )}
                  <div ref={chatEndRef} />
                </div>

                <form onSubmit={onHelpSubmit} className="mt-3 flex gap-2">
                  <input
                    value={chatInput}
                    onChange={(event) => setChatInput(event.target.value)}
                    placeholder="Type your issue here..."
                    className="w-full rounded-xl border border-[#D7DEE9] bg-white px-4 py-3 font-inter text-sm text-[#111827] placeholder:text-[#94A3B8]"
                  />
                  <button
                    type="submit"
                    disabled={isHelping || !chatInput.trim()}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2F5CFF] px-4 py-3 font-inter text-sm font-semibold text-white transition-colors hover:bg-[#264ADE] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isHelping ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                  </button>
                </form>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {quickHelpPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => {
                      askHelpAgent(prompt);
                    }}
                    className="rounded-full border border-[#D7DEE9] bg-[#F8FAFF] px-3 py-1.5 font-inter text-xs text-[#334155] transition-colors hover:bg-[#EEF3FF]"
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              {helpError && (
                <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 font-inter text-sm text-red-600">
                  {helpError}
                </div>
              )}
            </section>

            <footer className="mt-8 rounded-2xl border border-[#E5EAF4] bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="font-inter text-sm text-[#64748B]">
                  LearnHub: role-based learning workspace for students, instructors, and admins.
                </p>
              </div>
            </footer>
          </main>
        </div>
      </div>
    </div>
  );
}
