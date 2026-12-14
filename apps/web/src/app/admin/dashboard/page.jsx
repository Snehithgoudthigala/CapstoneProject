import { useState, useEffect } from "react";
import useUser from "@/utils/useUser";
import {
  Shield,
  Users,
  BookOpen,
  LogOut,
  CheckCircle,
  XCircle,
  Clock,
} from "lucide-react";

export default function AdminDashboard() {
  const { data: user, loading: userLoading } = useUser();
  const [profile, setProfile] = useState(null);
  const [users, setUsers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("courses");
  const [approving, setApproving] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch profile
        const profileRes = await fetch("/api/profile");
        if (profileRes.ok) {
          const profileData = await profileRes.json();
          if (profileData.profile?.role !== "admin") {
            window.location.href = "/dashboard";
            return;
          }
          setProfile(profileData.profile);
        }

        // Fetch all users
        const usersRes = await fetch("/api/admin/users");
        if (usersRes.ok) {
          const usersData = await usersRes.json();
          setUsers(usersData.users || []);
        }

        // Fetch all courses
        const coursesRes = await fetch("/api/admin/courses");
        if (coursesRes.ok) {
          const coursesData = await coursesRes.json();
          setCourses(coursesData.courses || []);
        }
      } catch (err) {
        console.error("Error fetching data:", err);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchData();
    }
  }, [user]);

  const handleApprove = async (courseId, status) => {
    setApproving(courseId);

    try {
      const res = await fetch(`/api/admin/courses/${courseId}/approve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      if (res.ok) {
        // Refresh courses
        const coursesRes = await fetch("/api/admin/courses");
        if (coursesRes.ok) {
          const coursesData = await coursesRes.json();
          setCourses(coursesData.courses || []);
        }
      } else {
        const data = await res.json();
        alert(data.error || "Failed to update course status");
      }
    } catch (err) {
      console.error("Error updating course:", err);
      alert("Failed to update course status");
    } finally {
      setApproving(null);
    }
  };

  const getRoleBadge = (role) => {
    const badges = {
      student: {
        bg: "bg-blue-100 dark:bg-blue-900 dark:bg-opacity-20",
        text: "text-blue-700 dark:text-blue-400",
      },
      instructor: {
        bg: "bg-purple-100 dark:bg-purple-900 dark:bg-opacity-20",
        text: "text-purple-700 dark:text-purple-400",
      },
      admin: {
        bg: "bg-orange-100 dark:bg-orange-900 dark:bg-opacity-20",
        text: "text-orange-700 dark:text-orange-400",
      },
    };

    const config = badges[role] || badges.student;

    return (
      <span
        className={`px-2 py-1 rounded text-xs font-inter font-medium ${config.bg} ${config.text}`}
      >
        {role}
      </span>
    );
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: {
        bg: "bg-yellow-100 dark:bg-yellow-900 dark:bg-opacity-20",
        text: "text-yellow-700 dark:text-yellow-400",
        icon: Clock,
      },
      approved: {
        bg: "bg-green-100 dark:bg-green-900 dark:bg-opacity-20",
        text: "text-green-700 dark:text-green-400",
        icon: CheckCircle,
      },
      rejected: {
        bg: "bg-red-100 dark:bg-red-900 dark:bg-opacity-20",
        text: "text-red-700 dark:text-red-400",
        icon: XCircle,
      },
    };

    const config = badges[status] || badges.pending;
    const Icon = config.icon;

    return (
      <span
        className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-inter font-medium ${config.bg} ${config.text}`}
      >
        <Icon size={14} />
        {status}
      </span>
    );
  };

  if (userLoading || loading) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-[#F7F9FC] dark:bg-[#121212]">
        <div className="text-center">
          <div className="w-12 h-12 bg-[#FF983B] rounded-lg flex items-center justify-center mx-auto mb-4 animate-pulse">
            <Shield size={28} className="text-white" />
          </div>
          <p className="font-inter text-[#64748B] dark:text-[#9CA3AF]">
            Loading dashboard...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F9FC] dark:bg-[#121212]">
      {/* Header */}
      <header className="bg-white dark:bg-[#1E1E1E] border-b border-[#E7ECF3] dark:border-[#2A2A2A]">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#FF983B] rounded-lg flex items-center justify-center">
              <Shield size={24} className="text-white" />
            </div>
            <div>
              <h1 className="font-poppins font-bold text-xl text-[#0B0F1A] dark:text-white">
                EduPortal
              </h1>
              <p className="font-inter text-xs text-[#64748B] dark:text-[#9CA3AF]">
                Admin Dashboard
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="font-inter text-sm font-semibold text-[#0B0F1A] dark:text-white">
                {profile?.full_name}
              </p>
              <p className="font-inter text-xs text-[#64748B] dark:text-[#9CA3AF]">
                {user?.email}
              </p>
            </div>
            <a
              href="/account/logout"
              className="p-2 hover:bg-[#F7F9FC] dark:hover:bg-[#262626] rounded-lg transition-colors"
            >
              <LogOut
                size={20}
                className="text-[#64748B] dark:text-[#9CA3AF]"
              />
            </a>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Stats Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white dark:bg-[#1E1E1E] rounded-xl p-6 border border-[#E7ECF3] dark:border-[#2A2A2A]">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-[#DDF7F5] dark:bg-[#1A2F2B] rounded-lg flex items-center justify-center">
                <Users size={24} className="text-[#30C4B5]" />
              </div>
            </div>
            <h3 className="font-poppins font-bold text-2xl text-[#0B0F1A] dark:text-white mb-1">
              {users.length}
            </h3>
            <p className="font-inter text-sm text-[#64748B] dark:text-[#9CA3AF]">
              Total Users
            </p>
          </div>

          <div className="bg-white dark:bg-[#1E1E1E] rounded-xl p-6 border border-[#E7ECF3] dark:border-[#2A2A2A]">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-[#EFE9FF] dark:bg-[#2A2440] rounded-lg flex items-center justify-center">
                <BookOpen size={24} className="text-[#805EFF]" />
              </div>
            </div>
            <h3 className="font-poppins font-bold text-2xl text-[#0B0F1A] dark:text-white mb-1">
              {courses.length}
            </h3>
            <p className="font-inter text-sm text-[#64748B] dark:text-[#9CA3AF]">
              Total Courses
            </p>
          </div>

          <div className="bg-white dark:bg-[#1E1E1E] rounded-xl p-6 border border-[#E7ECF3] dark:border-[#2A2A2A]">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-[#FFF1E4] dark:bg-[#3D2B1A] rounded-lg flex items-center justify-center">
                <Clock size={24} className="text-[#FF983B]" />
              </div>
            </div>
            <h3 className="font-poppins font-bold text-2xl text-[#0B0F1A] dark:text-white mb-1">
              {courses.filter((c) => c.status === "pending").length}
            </h3>
            <p className="font-inter text-sm text-[#64748B] dark:text-[#9CA3AF]">
              Pending Approval
            </p>
          </div>

          <div className="bg-white dark:bg-[#1E1E1E] rounded-xl p-6 border border-[#E7ECF3] dark:border-[#2A2A2A]">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-[#DDF7F5] dark:bg-[#1A2F2B] rounded-lg flex items-center justify-center">
                <CheckCircle size={24} className="text-[#30C4B5]" />
              </div>
            </div>
            <h3 className="font-poppins font-bold text-2xl text-[#0B0F1A] dark:text-white mb-1">
              {courses.filter((c) => c.status === "approved").length}
            </h3>
            <p className="font-inter text-sm text-[#64748B] dark:text-[#9CA3AF]">
              Approved
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border border-[#E7ECF3] dark:border-[#2A2A2A]">
          <div className="border-b border-[#E7ECF3] dark:border-[#2A2A2A] px-6">
            <div className="flex gap-6">
              <button
                onClick={() => setActiveTab("courses")}
                className={`py-4 font-inter font-medium text-sm border-b-2 transition-colors ${
                  activeTab === "courses"
                    ? "border-[#FF983B] text-[#FF983B]"
                    : "border-transparent text-[#64748B] dark:text-[#9CA3AF] hover:text-[#0B0F1A] dark:hover:text-white"
                }`}
              >
                Course Management
              </button>
              <button
                onClick={() => setActiveTab("users")}
                className={`py-4 font-inter font-medium text-sm border-b-2 transition-colors ${
                  activeTab === "users"
                    ? "border-[#FF983B] text-[#FF983B]"
                    : "border-transparent text-[#64748B] dark:text-[#9CA3AF] hover:text-[#0B0F1A] dark:hover:text-white"
                }`}
              >
                User Management
              </button>
            </div>
          </div>

          <div className="p-6">
            {activeTab === "courses" ? (
              <div>
                <h3 className="font-poppins font-semibold text-lg text-[#0B0F1A] dark:text-white mb-4">
                  All Courses
                </h3>

                {courses.length === 0 ? (
                  <div className="text-center py-12">
                    <BookOpen
                      size={48}
                      className="text-[#64748B] dark:text-[#9CA3AF] mx-auto mb-3"
                    />
                    <p className="font-inter text-sm text-[#64748B] dark:text-[#9CA3AF]">
                      No courses yet
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {courses.map((course) => (
                      <div
                        key={course.id}
                        className="flex items-center gap-4 p-4 border border-[#E7ECF3] dark:border-[#2A2A2A] rounded-lg hover:bg-[#F7F9FC] dark:hover:bg-[#262626] transition-colors"
                      >
                        {course.thumbnail && (
                          <img
                            src={course.thumbnail}
                            alt={course.title}
                            className="w-24 h-16 object-cover rounded"
                          />
                        )}

                        <div className="flex-1">
                          <h4 className="font-poppins font-semibold text-base text-[#0B0F1A] dark:text-white mb-1">
                            {course.title}
                          </h4>
                          <div className="flex items-center gap-3">
                            <span className="font-inter text-sm text-[#64748B] dark:text-[#9CA3AF]">
                              by {course.instructor_name}
                            </span>
                            {getStatusBadge(course.status)}
                            {course.difficulty_level && (
                              <span className="px-2 py-1 rounded text-xs font-inter font-medium bg-[#F7F9FC] dark:bg-[#262626] text-[#64748B] dark:text-[#9CA3AF]">
                                {course.difficulty_level}
                              </span>
                            )}
                          </div>
                        </div>

                        {course.status === "pending" && (
                          <div className="flex gap-2">
                            <button
                              onClick={() =>
                                handleApprove(course.id, "approved")
                              }
                              disabled={approving === course.id}
                              className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white font-inter font-medium text-sm rounded-lg transition-colors disabled:opacity-50"
                            >
                              <CheckCircle size={16} className="inline mr-1" />
                              Approve
                            </button>
                            <button
                              onClick={() =>
                                handleApprove(course.id, "rejected")
                              }
                              disabled={approving === course.id}
                              className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white font-inter font-medium text-sm rounded-lg transition-colors disabled:opacity-50"
                            >
                              <XCircle size={16} className="inline mr-1" />
                              Reject
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div>
                <h3 className="font-poppins font-semibold text-lg text-[#0B0F1A] dark:text-white mb-4">
                  All Users
                </h3>

                {users.length === 0 ? (
                  <div className="text-center py-12">
                    <Users
                      size={48}
                      className="text-[#64748B] dark:text-[#9CA3AF] mx-auto mb-3"
                    />
                    <p className="font-inter text-sm text-[#64748B] dark:text-[#9CA3AF]">
                      No users yet
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-[#E7ECF3] dark:border-[#2A2A2A]">
                          <th className="text-left py-3 px-4 font-inter font-semibold text-sm text-[#64748B] dark:text-[#9CA3AF]">
                            Name
                          </th>
                          <th className="text-left py-3 px-4 font-inter font-semibold text-sm text-[#64748B] dark:text-[#9CA3AF]">
                            Email
                          </th>
                          <th className="text-left py-3 px-4 font-inter font-semibold text-sm text-[#64748B] dark:text-[#9CA3AF]">
                            Role
                          </th>
                          <th className="text-left py-3 px-4 font-inter font-semibold text-sm text-[#64748B] dark:text-[#9CA3AF]">
                            Joined
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.map((user) => (
                          <tr
                            key={user.id}
                            className="border-b border-[#E7ECF3] dark:border-[#2A2A2A] hover:bg-[#F7F9FC] dark:hover:bg-[#262626] transition-colors"
                          >
                            <td className="py-3 px-4 font-inter text-sm text-[#0B0F1A] dark:text-white">
                              {user.full_name}
                            </td>
                            <td className="py-3 px-4 font-inter text-sm text-[#64748B] dark:text-[#9CA3AF]">
                              {user.email}
                            </td>
                            <td className="py-3 px-4">
                              {getRoleBadge(user.role)}
                            </td>
                            <td className="py-3 px-4 font-inter text-sm text-[#64748B] dark:text-[#9CA3AF]">
                              {new Date(user.created_at).toLocaleDateString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
