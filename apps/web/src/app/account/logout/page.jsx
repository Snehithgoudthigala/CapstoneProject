import { useState } from "react";
import useAuth from "@/utils/useAuth";
import { Loader2, LogOut, ShieldCheck } from "lucide-react";

export default function LogoutPage() {
  const { signOut } = useAuth();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [error, setError] = useState("");

  const handleSignOut = async () => {
    setIsSigningOut(true);
    setError("");
    try {
      await signOut({
        callbackUrl: "/account/signin",
        redirect: true,
      });
    } catch (err) {
      console.error("Sign out failed:", err);
      setError("Could not sign out right now. Please try again.");
      setIsSigningOut(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#DAE8FF] via-[#E5F0FF] to-[#E8DBFF] p-4 sm:p-6">
      <div className="pointer-events-none absolute -left-16 bottom-8 h-56 w-56 rounded-full bg-[#75B7FF]/60 blur-2xl" />
      <div className="pointer-events-none absolute -right-16 top-12 h-56 w-56 rounded-full bg-[#A68AFF]/45 blur-2xl" />

      <div className="mx-auto flex min-h-[calc(100vh-2rem)] w-full max-w-5xl items-center justify-center">
        <section className="w-full max-w-3xl overflow-hidden rounded-3xl border border-white/70 bg-white/95 shadow-2xl backdrop-blur-sm">
          <div className="grid md:grid-cols-2">
            <div className="p-6 sm:p-8">
              <a href="/" className="mb-6 inline-flex items-center gap-2">
                <img
                  src="/learnhub-logo.svg"
                  alt="Learning Platform"
                  className="h-12 w-auto rounded-md object-contain"
                />
              </a>

              <h1 className="font-poppins text-3xl font-bold text-[#111827]">Sign out</h1>
              <p className="mt-2 font-inter text-sm text-[#64748B]">
                End this session securely on this device.
              </p>

              <div className="mt-6 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFF] p-4">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 rounded-lg bg-[#EAF2FF] p-2 text-[#2F5CFF]">
                    <ShieldCheck size={16} />
                  </span>
                  <div>
                    <p className="font-inter text-sm font-semibold text-[#1E293B]">
                      Safe logout
                    </p>
                    <p className="mt-1 font-inter text-xs text-[#64748B]">
                      You can sign in again anytime with your credentials or social account.
                    </p>
                  </div>
                </div>
              </div>

              {error && (
                <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 font-inter text-sm text-red-600">
                  {error}
                </div>
              )}

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={isSigningOut}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#2F5CFF] px-5 py-3 font-inter text-sm font-semibold text-white transition-colors hover:bg-[#264ADE] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSigningOut ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Signing out...
                    </>
                  ) : (
                    <>
                      <LogOut size={16} />
                      Sign out
                    </>
                  )}
                </button>
                <a
                  href="/dashboard"
                  className="inline-flex flex-1 items-center justify-center rounded-lg border border-[#D7DEE9] px-5 py-3 font-inter text-sm font-semibold text-[#334155] transition-colors hover:bg-[#F8FAFF]"
                >
                  Cancel
                </a>
              </div>
            </div>

            <div className="relative hidden overflow-hidden bg-gradient-to-br from-[#1E3A8A] via-[#2F5CFF] to-[#4F46E5] md:block">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.22),transparent_44%)]" />
              <div className="absolute left-8 top-8 h-56 w-56 rounded-full border border-white/20" />
              <div className="absolute bottom-8 right-8 h-40 w-40 rounded-full border border-white/20" />

              <div className="relative flex h-full flex-col justify-between p-8 text-white">
                <div>
                  <p className="font-inter text-xs uppercase tracking-[0.3em] text-white/80">
                    Session control
                  </p>
                  <h2 className="mt-3 font-poppins text-3xl font-bold leading-tight">
                    Keep your account
                    <br />
                    protected.
                  </h2>
                </div>

                <div className="rounded-2xl bg-black/25 p-5 backdrop-blur-sm">
                  <p className="font-inter text-sm leading-6 text-white/95">
                    Use logout when you are on a shared system. This keeps your course data and
                    profile secure.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
