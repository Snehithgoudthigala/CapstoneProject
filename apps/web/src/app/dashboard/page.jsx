import { useEffect, useState } from "react";
import useUser from "@/utils/useUser";
import { BookOpen } from "lucide-react";

export default function DashboardRedirect() {
  const { data: user, loading: userLoading } = useUser();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const redirectToDashboard = async () => {
      if (userLoading) return;

      if (!user) {
        window.location.href = "/account/signin";
        return;
      }

      try {
        const res = await fetch("/api/profile");
        if (!res.ok) {
          window.location.href = "/onboarding";
          return;
        }

        const data = await res.json();
        if (!data.profile) {
          window.location.href = "/onboarding";
          return;
        }

        // Redirect based on role
        const role = data.profile.role;
        if (role === "student") {
          window.location.href = "/student/dashboard";
        } else if (role === "instructor") {
          window.location.href = "/instructor/dashboard";
        } else if (role === "admin") {
          window.location.href = "/admin/dashboard";
        } else {
          window.location.href = "/onboarding";
        }
      } catch (err) {
        console.error("Error fetching profile:", err);
        window.location.href = "/onboarding";
      }
    };

    redirectToDashboard();
  }, [user, userLoading]);

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#F7F9FC] dark:bg-[#121212]">
      <div className="text-center">
        <div className="w-12 h-12 bg-[#30C4B5] rounded-lg flex items-center justify-center mx-auto mb-4 animate-pulse">
          <BookOpen size={28} className="text-white" />
        </div>
        <p className="font-inter text-[#64748B] dark:text-[#9CA3AF]">
          Loading your dashboard...
        </p>
      </div>
    </div>
  );
}
