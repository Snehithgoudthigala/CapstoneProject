import { useState } from "react";
import useUser from "@/utils/useUser";
import { Shield, AlertCircle, CheckCircle } from "lucide-react";

export default function PromoteAdminPage() {
  const { data: user, loading: userLoading } = useUser();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const handlePromote = async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/admin/make-admin", {
        method: "POST",
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to promote to admin");
      }

      setSuccess(true);
      setTimeout(() => {
        window.location.href = "/dashboard";
      }, 2000);
    } catch (err) {
      console.error("Error promoting to admin:", err);
      setError(err.message);
      setLoading(false);
    }
  };

  if (userLoading) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-[#F7F9FC] dark:bg-[#121212]">
        <div className="text-center">
          <div className="w-12 h-12 bg-[#FF983B] rounded-lg flex items-center justify-center mx-auto mb-4 animate-pulse">
            <Shield size={28} className="text-white" />
          </div>
          <p className="font-inter text-[#64748B] dark:text-[#9CA3AF]">
            Loading...
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    if (typeof window !== "undefined") {
      window.location.href = "/account/signin";
    }
    return null;
  }

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#F7F9FC] dark:bg-[#121212] p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <div className="w-12 h-12 bg-[#FF983B] rounded-lg flex items-center justify-center">
              <Shield size={28} className="text-white" />
            </div>
          </div>
          <h1 className="font-poppins font-bold text-3xl text-[#0B0F1A] dark:text-white mb-2">
            Promote to Admin
          </h1>
          <p className="font-inter text-sm text-[#64748B] dark:text-[#9CA3AF]">
            This is a one-time action to create the first admin user
          </p>
        </div>

        <div className="bg-white dark:bg-[#1E1E1E] rounded-xl p-8 shadow-sm border border-[#E7ECF3] dark:border-[#2A2A2A]">
          {/* Warning */}
          <div className="mb-6 p-4 bg-yellow-50 dark:bg-yellow-900 dark:bg-opacity-20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
            <div className="flex gap-3">
              <AlertCircle
                size={20}
                className="text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-0.5"
              />
              <div>
                <p className="font-inter text-sm text-yellow-800 dark:text-yellow-300 font-semibold mb-1">
                  Important Instructions
                </p>
                <ul className="font-inter text-xs text-yellow-700 dark:text-yellow-400 space-y-1">
                  <li>
                    • This route should be deleted after creating your first
                    admin
                  </li>
                  <li>• Delete both the API route and this page after use</li>
                  <li>• Do this in both development and production</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="mb-6">
            <p className="font-inter text-sm text-[#64748B] dark:text-[#9CA3AF] mb-2">
              Current user:{" "}
              <span className="font-semibold text-[#0B0F1A] dark:text-white">
                {user.email}
              </span>
            </p>
          </div>

          {error && (
            <div className="mb-4 rounded-lg bg-red-50 dark:bg-red-900 dark:bg-opacity-20 border border-red-200 dark:border-red-800 p-3 text-sm text-red-600 dark:text-red-400 font-inter">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-4 rounded-lg bg-green-50 dark:bg-green-900 dark:bg-opacity-20 border border-green-200 dark:border-green-800 p-3 font-inter">
              <div className="flex items-center gap-2 text-green-600 dark:text-green-400">
                <CheckCircle size={18} />
                <span className="text-sm font-semibold">
                  Successfully promoted to admin! Redirecting...
                </span>
              </div>
            </div>
          )}

          <button
            onClick={handlePromote}
            disabled={loading || success}
            className="w-full bg-[#FF983B] hover:bg-[#E6863C] text-white font-inter font-semibold text-sm rounded-lg px-6 py-3 transition-colors focus:outline-none focus:ring-2 focus:ring-[#FF983B] focus:ring-opacity-40 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading
              ? "Promoting..."
              : success
                ? "Success!"
                : "Promote to Admin"}
          </button>

          <p className="mt-4 text-center font-inter text-xs text-[#64748B] dark:text-[#9CA3AF]">
            Files to delete after use:
            <br />
            <code className="text-[#FF983B]">
              /apps/web/src/app/api/admin/make-admin/route.js
              <br />
              /apps/web/src/app/promote-admin/page.jsx
            </code>
          </p>
        </div>
      </div>
    </div>
  );
}
