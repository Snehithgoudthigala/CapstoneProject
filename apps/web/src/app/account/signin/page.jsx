import { useState } from "react";
import useAuth from "@/utils/useAuth";
import { Eye, EyeOff, Facebook, Github } from "lucide-react";

export default function SignInPage() {
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [socialLoading, setSocialLoading] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const {
    signInWithCredentials,
    signInWithGoogle,
    signInWithGithub,
    signInWithFacebook,
  } = useAuth();

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (!email || !password) {
      setError("Please fill in all fields");
      setLoading(false);
      return;
    }

    try {
      await signInWithCredentials({
        email,
        password,
        callbackUrl: "/dashboard",
        redirect: true,
      });
    } catch (err) {
      const errorMessages = {
        OAuthSignin: "Could not start sign-in. Please try again.",
        OAuthCallback: "Sign-in failed. Please try again.",
        CredentialsSignin: "Invalid email or password. Please try again.",
        AccessDenied: "Access denied.",
        Configuration: "Sign-in is not configured correctly.",
      };

      setError(errorMessages[err.message] || "Something went wrong. Please try again.");
      setLoading(false);
    }
  };

  const handleSocialSignIn = async (providerName, providerFn) => {
    setError(null);
    setSocialLoading(providerName);

    try {
      const result = await providerFn({
        callbackUrl: "/dashboard",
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

      throw new Error("Unable to start social sign-in.");
    } catch (err) {
      const errorMessages = {
        Configuration: `${providerName} sign-in is not configured yet.`,
        OAuthSignin: `Could not start ${providerName} sign-in. Please try again.`,
        OAuthCallback: `${providerName} sign-in failed. Please try again.`,
        AccessDenied: "Access denied by provider.",
      };

      setError(errorMessages[err.message] || "Social sign-in failed. Please try again.");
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

              <h1 className="font-poppins text-3xl font-bold text-[#111827]">Welcome back</h1>
              <p className="mt-2 font-inter text-sm text-[#64748B]">
                Sign in to continue learning, track progress, and access your dashboard.
              </p>

              <div className="mt-5 inline-flex w-full rounded-xl bg-[#EEF2F7] p-1">
                <a
                  href="/account/signup"
                  className="w-1/2 rounded-lg px-3 py-2 text-center font-inter text-sm font-medium text-[#6B7280] transition-colors hover:text-[#111827]"
                >
                  Sign up
                </a>
                <button
                  type="button"
                  className="w-1/2 rounded-lg bg-white px-3 py-2 font-inter text-sm font-semibold text-[#111827] shadow-sm"
                >
                  Log in
                </button>
              </div>

              <form noValidate onSubmit={onSubmit} className="mt-5 space-y-4">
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
                      placeholder="Enter your password"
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
                  {loading ? "Signing in..." : "Log in"}
                </button>

                <div className="flex items-center gap-3 pt-1">
                  <span className="h-px flex-1 bg-[#E2E8F0]" />
                  <span className="font-inter text-xs text-[#94A3B8]">Or sign in with</span>
                  <span className="h-px flex-1 bg-[#E2E8F0]" />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => handleSocialSignIn("Google", signInWithGoogle)}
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
                    onClick={() => handleSocialSignIn("GitHub", signInWithGithub)}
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
                    onClick={() => handleSocialSignIn("Facebook", signInWithFacebook)}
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
                  By signing in, you agree to our Terms of Service and Privacy Policy.
                </p>
              </form>
            </div>

            <div className="relative hidden overflow-hidden bg-gradient-to-br from-[#1E3A8A] via-[#2F5CFF] to-[#4F46E5] md:block">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.22),transparent_44%)]" />
              <div className="absolute left-8 top-8 h-56 w-56 rounded-full border border-white/20" />
              <div className="absolute bottom-8 right-8 h-40 w-40 rounded-full border border-white/20" />

              <div className="relative flex h-full flex-col justify-between p-8 text-white">
                <div>
                  <p className="font-inter text-xs uppercase tracking-[0.3em] text-white/80">Learning spotlight</p>
                  <h2 className="mt-3 font-poppins text-3xl font-bold leading-tight">
                    Pick up where
                    <br />
                    you left off.
                  </h2>
                </div>

                <div className="rounded-2xl bg-black/25 p-5 backdrop-blur-sm">
                  <p className="font-inter text-sm leading-6 text-white/95">
                    LearnHub keeps your progress synced across courses. Sign in and continue your
                    lessons, quizzes, and assignments without losing momentum.
                  </p>
                  <p className="mt-3 font-inter text-xs text-white/75">Aarav, Full-stack Learner</p>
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
