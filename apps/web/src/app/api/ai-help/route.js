const SUPPORT_ROUTES = [
  { path: "/", title: "Home" },
  { path: "/account/signin", title: "Sign In" },
  { path: "/account/signup", title: "Sign Up" },
  { path: "/onboarding", title: "Onboarding" },
  { path: "/dashboard", title: "Dashboard" },
  { path: "/student/dashboard", title: "Student Dashboard" },
  { path: "/instructor/dashboard", title: "Instructor Dashboard" },
  { path: "/admin/dashboard", title: "Admin Dashboard" },
  { path: "/courses", title: "Courses" },
];

const fallbackAdvice = [
  {
    test: (q) =>
      q.includes("signup") ||
      q.includes("sign up") ||
      q.includes("register") ||
      q.includes("create account"),
    answer:
      "If signup is failing, check that email, full name, and password are filled, and use a password with at least 6 characters. If the email already exists, sign in instead.",
    suggestions: [
      { label: "Open Sign Up", path: "/account/signup" },
      { label: "Open Sign In", path: "/account/signin" },
    ],
  },
  {
    test: (q) =>
      q.includes("login") ||
      q.includes("log in") ||
      q.includes("signin") ||
      q.includes("sign in"),
    answer:
      "For login issues, verify your email/password and ensure your account was created first. If you just registered, complete onboarding before expecting dashboard data.",
    suggestions: [
      { label: "Open Sign In", path: "/account/signin" },
      { label: "Open Onboarding", path: "/onboarding" },
    ],
  },
  {
    test: (q) =>
      q.includes("course") ||
      q.includes("courses") ||
      q.includes("instructor") ||
      q.includes("student"),
    answer:
      "Course visibility depends on role and status. Students see approved courses. Instructors can create courses in instructor dashboard, and admins approve pending courses.",
    suggestions: [
      { label: "Open Courses", path: "/courses" },
      { label: "Instructor Dashboard", path: "/instructor/dashboard" },
      { label: "Admin Dashboard", path: "/admin/dashboard" },
    ],
  },
  {
    test: (q) => q.includes("500") || q.includes("error") || q.includes("internal server"),
    answer:
      "A 500 error usually means an API-side issue. Check server logs, verify required env vars, and retry after restarting the dev server.",
    suggestions: [
      { label: "Go Home", path: "/" },
      { label: "Try Sign In", path: "/account/signin" },
    ],
  },
];

const defaultFallback = {
  answer:
    "I can help with signup/login issues, role access, course creation, and dashboard navigation. Describe the exact error or behavior you are seeing.",
  suggestions: [
    { label: "Open Courses", path: "/courses" },
    { label: "Open Dashboard", path: "/dashboard" },
  ],
};

const clampHistory = (history) =>
  (Array.isArray(history) ? history : [])
    .filter(
      (item) =>
        item &&
        (item.role === "user" || item.role === "assistant") &&
        typeof item.content === "string" &&
        item.content.trim().length > 0,
    )
    .slice(-8)
    .map((item) => ({
      role: item.role,
      content: item.content.trim().slice(0, 600),
    }));

const clampSuggestions = (suggestions) =>
  (Array.isArray(suggestions) ? suggestions : [])
    .filter((item) => item && typeof item.label === "string")
    .map((item) => ({
      label: item.label,
      path: typeof item.path === "string" ? item.path : "",
    }))
    .slice(0, 4);

function normalizeRouteSuggestion(path) {
  if (!path || typeof path !== "string") return "";
  const direct = SUPPORT_ROUTES.find((route) => route.path === path);
  if (direct) return direct.path;
  const normalized = path.trim().toLowerCase();
  return (
    SUPPORT_ROUTES.find(
      (route) =>
        route.path.toLowerCase() === normalized || route.title.toLowerCase() === normalized,
    )?.path ?? ""
  );
}

function runFallback(query) {
  const normalized = query.toLowerCase();
  const match = fallbackAdvice.find((item) => item.test(normalized));
  return match ?? defaultFallback;
}

async function getLlmHelp(query, history = []) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";
  const prompt = `
You are a concise support assistant for an Edu Portal web app.
Give practical troubleshooting guidance for user issues.
Allowed routes for suggestions:
${JSON.stringify(SUPPORT_ROUTES)}

Conversation history:
${JSON.stringify(history)}

Latest user problem: "${query}"

Return strict JSON:
{
  "answer": "short helpful answer",
  "suggestions": [{"label":"string","path":"one allowed route path"}]
}
`;

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content:
            "Return JSON only. Keep guidance practical and concise. Suggest only provided routes.",
        },
        { role: "user", content: prompt },
      ],
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`LLM request failed (${response.status}): ${text}`);
  }

  const json = await response.json();
  const content = json?.choices?.[0]?.message?.content;
  if (!content || typeof content !== "string") {
    throw new Error("LLM returned empty content.");
  }

  const parsed = JSON.parse(content);
  const answer =
    typeof parsed.answer === "string" && parsed.answer.trim().length > 0
      ? parsed.answer.trim()
      : defaultFallback.answer;
  const suggestions = clampSuggestions(parsed.suggestions).map((item) => ({
    label: item.label,
    path: normalizeRouteSuggestion(item.path),
  }));

  return {
    answer,
    suggestions: suggestions.filter((item) => item.path),
    source: `openai:${model}`,
  };
}

export async function POST(request) {
  try {
    const body = await request.json();
    const query = typeof body?.query === "string" ? body.query.trim() : "";
    const history = clampHistory(body?.history);

    if (!query) {
      return Response.json({ error: "Query is required." }, { status: 400 });
    }

    let result = null;
    try {
      result = await getLlmHelp(query, history);
    } catch (llmError) {
      console.warn("LLM help failed, using fallback:", llmError);
    }

    if (!result) {
      const fallback = runFallback(query);
      result = {
        answer: fallback.answer,
        suggestions: fallback.suggestions,
        source: "rule-based",
      };
    }

    return Response.json({ query, result });
  } catch (err) {
    console.error("POST /api/ai-help error:", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
