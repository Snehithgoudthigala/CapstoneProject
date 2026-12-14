import { useState, useEffect } from "react";
import useUser from "@/utils/useUser";
import { BookOpen } from "lucide-react";

export default function OnboardingPage() {
  const { data: user, loading: userLoading } = useUser();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    // If user already has a profile, redirect to dashboard
    const checkProfile = async () => {
      if (!user) return;

      try {
        const res = await fetch("/api/profile");
        if (res.ok) {
          const data = await res.json();
          if (data.profile) {
            window.location.href = "/dashboard";
          }
        }
      } catch (err) {
        console.error("Error checking profile:", err);
      }
    };

    checkProfile();
  }, [user]);

  const completeOnboarding = async () => {
    setLoading(true);
    setError(null);

    try {
      const role = localStorage.getItem("pendingRole") || "student";
      const fullName =
        localStorage.getItem("pendingFullName") || user?.name || "";

      const res = await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName,
          role: role,
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to create profile");
      }

      // Clear localStorage
      localStorage.removeItem("pendingRole");
      localStorage.removeItem("pendingFullName");

      setSuccess(true);
      setTimeout(() => {
        window.location.href = "/dashboard";
      }, 1000);
    } catch (err) {
      console.error("Error completing onboarding:", err);
      setError("Failed to complete setup. Please try again.");
      setLoading(false);
    }
  };

  if (userLoading) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-[#F7F9FC] dark:bg-[#121212]">
        <div className="text-center">
          <div className="w-12 h-12 bg-[#30C4B5] rounded-lg flex items-center justify-center mx-auto mb-4 animate-pulse">
            <BookOpen size={28} className="text-white" />
          </div>
          <p className="font-inter text-[#64748B] dark:text-[#9CA3AF]">
            Loading...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#F7F9FC] dark:bg-[#121212] p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <div className="w-12 h-12 bg-[#30C4B5] rounded-lg flex items-center justify-center">
              <BookOpen size={28} className="text-white" />
            </div>
          </div>
          <h1 className="font-poppins font-bold text-3xl text-[#0B0F1A] dark:text-white mb-2">
            Welcome! 🎉
          </h1>
          <p className="font-inter text-sm text-[#64748B] dark:text-[#9CA3AF]">
            Let's set up your account and get you started
          </p>
        </div>

        <div className="bg-white dark:bg-[#1E1E1E] rounded-xl p-8 shadow-sm border border-[#E7ECF3] dark:border-[#2A2A2A]">
          {error && (
            <div className="mb-4 rounded-lg bg-red-50 dark:bg-red-900 dark:bg-opacity-20 border border-red-200 dark:border-red-800 p-3 text-sm text-red-600 dark:text-red-400 font-inter">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-4 rounded-lg bg-green-50 dark:bg-green-900 dark:bg-opacity-20 border border-green-200 dark:border-green-800 p-3 text-sm text-green-600 dark:text-green-400 font-inter">
              Profile created successfully! Redirecting...
            </div>
          )}

          <button
            onClick={completeOnboarding}
            disabled={loading || success}
            className="w-full bg-[#30C4B5] hover:bg-[#29AF9F] active:bg-[#239E8F] text-white font-inter font-semibold text-sm rounded-lg px-6 py-3 transition-colors focus:outline-none focus:ring-2 focus:ring-[#30C4B5] focus:ring-opacity-40 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading
              ? "Setting up..."
              : success
                ? "Success!"
                : "Complete Setup"}
          </button>
        </div>
      </div>
    </div>
  );
}
