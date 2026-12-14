import { useState } from "react";
import useAuth from "@/utils/useAuth";
import { Eye, EyeOff, Facebook, Github } from "lucide-react";

export default function SignUpPage() {
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [socialLoading, setSocialLoading] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState("student");
  const [showPassword, setShowPassword] = useState(false);

  const {
    signUpWithCredentials,
    signInWithGoogle,
    signInWithGithub,
    signInWithFacebook,
  } = useAuth();

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (!email || !password || !fullName) {
      setError("Please fill in all fields");
      setLoading(false);
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      setLoading(false);
      return;
    }

    try {
      localStorage.setItem("pendingRole", role);
      localStorage.setItem("pendingFullName", fullName);

      await signUpWithCredentials({
        email,
        password,
        name: fullName,
        callbackUrl: "/onboarding",
        redirect: true,
      });
    } catch (err) {
      const errorMessages = {
        OAuthSignin: "Could not start sign-up. Please try again.",
        EmailCreateAccount: "This email is already registered. Try signing in instead.",
        CredentialsSignin: "This email is already in use. Try signing in instead.",
      };

      setError(errorMessages[err.message] || "Something went wrong. Please try again.");
      setLoading(false);
    }
  };

  const handleSocialSignUp = async (providerName, providerFn) => {
    setError(null);
    setSocialLoading(providerName);

    try {
      localStorage.setItem("pendingRole", role);
      if (fullName.trim().length > 0) {
        localStorage.setItem("pendingFullName", fullName.trim());
      }

      const result = await providerFn({
        callbackUrl: "/onboarding",
        redirect: false,
      });

      if (typeof result === "string") {
        window.location.href = result;
        return;
      }

      if (result?.error) {
        throw new Error(result.error);
      }

      if (result?.url) {
        window.location.href = result.url;
        return;
      }

      throw new Error("Unable to start social sign-up.");
    } catch (err) {
      const errorMessages = {
        Configuration: `${providerName} sign-up is not configured yet.`,
        OAuthSignin: `Could not start ${providerName} sign-up. Please try again.`,
        OAuthCallback: `${providerName} sign-up failed. Please try again.`,
        AccessDenied: "Access denied by provider.",
      };

      setError(errorMessages[err.message] || "Social sign-up failed. Please try again.");
    } finally {
      setSocialLoading("");
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#DAE8FF] via-[#E5F0FF] to-[#E8DBFF] p-4 sm:p-6">
      <div className="pointer-events-none absolute -left-16 bottom-8 h-56 w-56 rounded-full bg-[#75B7FF]/60 blur-2xl" />
      <div className="pointer-events-none absolute -right-16 top-12 h-56 w-56 rounded-full bg-[#A68AFF]/45 blur-2xl" />

      <div className="mx-auto flex min-h-[calc(100vh-2rem)] w-full max-w-5xl items-center justify-center">
        <section className="w-full overflow-hidden rounded-3xl border border-white/70 bg-white/95 shadow-2xl backdrop-blur-sm">
          <div className="grid md:grid-cols-2">
            <div className="p-6 sm:p-8">
              <a href="/" className="mb-6 inline-flex items-center gap-2">
                <img
                  src="/learnhub-logo.svg"
                  alt="LearnHub"
                  className="h-12 w-auto rounded-md object-contain"
                />
              </a>

              <h1 className="font-poppins text-3xl font-bold text-[#111827]">Join for success</h1>
              <p className="mt-2 font-inter text-sm text-[#64748B]">
                Create your account to access courses, dashboards, and guided onboarding.
              </p>

              <div className="mt-5 inline-flex w-full rounded-xl bg-[#EEF2F7] p-1">
                <button
                  type="button"
                  className="w-1/2 rounded-lg bg-white px-3 py-2 font-inter text-sm font-semibold text-[#111827] shadow-sm"
                >
                  Sign up
                </button>
                <a
                  href="/account/signin"
                  className="w-1/2 rounded-lg px-3 py-2 text-center font-inter text-sm font-medium text-[#6B7280] transition-colors hover:text-[#111827]"
                >
                  Log in
                </a>
              </div>

              <form noValidate onSubmit={onSubmit} className="mt-5 space-y-4">
                <div className="space-y-1.5">
                  <label className="font-inter text-sm font-medium text-[#334155]">Full name</label>
                  <input
                    required
                    name="fullName"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full rounded-lg border border-[#D7DEE9] bg-white px-4 py-3 font-inter text-sm text-[#111827] placeholder:text-[#94A3B8] focus:border-[#2F5CFF]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-inter text-sm font-medium text-[#334155]">Email address</label>
                  <input
                    required
                    name="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-lg border border-[#D7DEE9] bg-white px-4 py-3 font-inter text-sm text-[#111827] placeholder:text-[#94A3B8] focus:border-[#2F5CFF]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-inter text-sm font-medium text-[#334155]">Password</label>
                  <div className="flex items-center rounded-lg border border-[#D7DEE9] bg-white pr-2">
                    <input
                      required
                      name="password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      className="w-full rounded-lg bg-transparent px-4 py-3 font-inter text-sm text-[#111827] placeholder:text-[#94A3B8]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((value) => !value)}
                      className="rounded-md p-1 text-[#64748B] transition-colors hover:bg-[#EEF2F7]"
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="font-inter text-sm font-medium text-[#334155]">Account role</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setRole("student")}
                      className={`rounded-lg border px-3 py-2 font-inter text-sm font-medium transition-colors ${
                        role === "student"
                          ? "border-[#2F5CFF] bg-[#ECF1FF] text-[#2F5CFF]"
                          : "border-[#D7DEE9] text-[#64748B] hover:border-[#2F5CFF]"
                      }`}
                    >
                      Student
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole("instructor")}
                      className={`rounded-lg border px-3 py-2 font-inter text-sm font-medium transition-colors ${
                        role === "instructor"
                          ? "border-[#2F5CFF] bg-[#ECF1FF] text-[#2F5CFF]"
                          : "border-[#D7DEE9] text-[#64748B] hover:border-[#2F5CFF]"
                      }`}
                    >
                      Instructor
                    </button>
                  </div>
                </div>

                {error && (
                  <div className="rounded-lg border border-red-200 bg-red-50 p-3 font-inter text-sm text-red-600">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading || !!socialLoading}
                  className="w-full rounded-lg bg-[#2F5CFF] px-5 py-3 font-inter text-sm font-semibold text-white transition-colors hover:bg-[#264ADE] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Creating account..." : "Sign up"}
                </button>

                <div className="flex items-center gap-3 pt-1">
                  <span className="h-px flex-1 bg-[#E2E8F0]" />
                  <span className="font-inter text-xs text-[#94A3B8]">Or sign up with</span>
                  <span className="h-px flex-1 bg-[#E2E8F0]" />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => handleSocialSignUp("Google", signInWithGoogle)}
                    disabled={loading || !!socialLoading}
                    className="inline-flex items-center justify-center rounded-lg border border-[#D7DEE9] px-3 py-2 text-[#475569] transition-colors hover:bg-[#F8FAFC]"
                    aria-label="Continue with Google"
                  >
                    {socialLoading === "Google" ? (
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#475569] border-t-transparent" />
                    ) : (
                      <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
                        <path
                          fill="#EA4335"
                          d="M12 10.2v3.9h5.4c-.2 1.2-1.4 3.6-5.4 3.6-3.2 0-5.8-2.7-5.8-6s2.6-6 5.8-6c1.8 0 3 .8 3.7 1.4l2.5-2.4C16.6 3.2 14.5 2.3 12 2.3 6.9 2.3 2.8 6.5 2.8 11.7S6.9 21 12 21c6.9 0 9.1-4.9 9.1-7.4 0-.5-.1-.9-.1-1.3H12z"
                        />
                      </svg>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSocialSignUp("GitHub", signInWithGithub)}
                    disabled={loading || !!socialLoading}
                    className="inline-flex items-center justify-center rounded-lg border border-[#D7DEE9] px-3 py-2 text-[#475569] transition-colors hover:bg-[#F8FAFC]"
                    aria-label="Continue with GitHub"
                  >
                    {socialLoading === "GitHub" ? (
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#475569] border-t-transparent" />
                    ) : (
                      <Github size={16} />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSocialSignUp("Facebook", signInWithFacebook)}
                    disabled={loading || !!socialLoading}
                    className="inline-flex items-center justify-center rounded-lg border border-[#D7DEE9] px-3 py-2 text-[#475569] transition-colors hover:bg-[#F8FAFC]"
                    aria-label="Continue with Facebook"
                  >
                    {socialLoading === "Facebook" ? (
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#475569] border-t-transparent" />
                    ) : (
                      <Facebook size={16} />
                    )}
                  </button>
                </div>

                <p className="pt-1 text-center font-inter text-xs text-[#94A3B8]">
                  By signing up, you agree to our Terms of Service and Privacy Policy.
                </p>
              </form>
            </div>

            <div className="relative hidden overflow-hidden bg-gradient-to-br from-[#1E3A8A] via-[#2F5CFF] to-[#4F46E5] md:block">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.22),transparent_44%)]" />
              <div className="absolute left-8 top-8 h-56 w-56 rounded-full border border-white/20" />
              <div className="absolute bottom-8 right-8 h-40 w-40 rounded-full border border-white/20" />

              <div className="relative flex h-full flex-col justify-between p-8 text-white">
                <div>
                  <p className="font-inter text-xs uppercase tracking-[0.3em] text-white/80">Student spotlight</p>
                  <h2 className="mt-3 font-poppins text-3xl font-bold leading-tight">
                    Learn with clarity,
                    <br />
                    practice with confidence.
                  </h2>
                </div>

                <div className="rounded-2xl bg-black/25 p-5 backdrop-blur-sm">
                  <p className="font-inter text-sm leading-6 text-white/95">
                    LearnHub helped me move from basics to real project delivery. The structured
                    course flow and instructor support made my learning consistent.
                  </p>
                  <p className="mt-3 font-inter text-xs text-white/75">Samira, CS Student</p>
                  <div className="mt-4 flex gap-1.5">
                    <span className="h-1.5 w-6 rounded-full bg-white" />
                    <span className="h-1.5 w-2 rounded-full bg-white/45" />
                    <span className="h-1.5 w-2 rounded-full bg-white/45" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
