import { useState, useEffect } from "react";
import useUser from "@/utils/useUser";
import {
  BookOpen,
  Users,
  Plus,
  LogOut,
  Clock,
  CheckCircle,
  XCircle,
} from "lucide-react";

export default function InstructorDashboard() {
  const { data: user, loading: userLoading } = useUser();
  const [profile, setProfile] = useState(null);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newCourse, setNewCourse] = useState({
    title: "",
    description: "",
    category: "",
    difficulty_level: "beginner",
    thumbnail: "",
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch profile
        const profileRes = await fetch("/api/profile");
        if (profileRes.ok) {
          const profileData = await profileRes.json();
          if (profileData.profile?.role !== "instructor") {
            window.location.href = "/dashboard";
            return;
          }
          setProfile(profileData.profile);
        }

        // Fetch instructor's courses
        const coursesRes = await fetch("/api/courses?my_courses=true");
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

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    setCreating(true);

    try {
      const res = await fetch("/api/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newCourse),
      });

      if (res.ok) {
        // Refresh courses
        const coursesRes = await fetch("/api/courses?my_courses=true");
        if (coursesRes.ok) {
          const coursesData = await coursesRes.json();
          setCourses(coursesData.courses || []);
        }

        setShowCreateModal(false);
        setNewCourse({
          title: "",
          description: "",
          category: "",
          difficulty_level: "beginner",
          thumbnail: "",
        });
      } else {
        const data = await res.json();
        alert(data.error || "Failed to create course");
      }
    } catch (err) {
      console.error("Error creating course:", err);
      alert("Failed to create course");
    } finally {
      setCreating(false);
    }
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
          <div className="w-12 h-12 bg-[#805EFF] rounded-lg flex items-center justify-center mx-auto mb-4 animate-pulse">
            <Users size={28} className="text-white" />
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
            <div className="w-10 h-10 bg-[#805EFF] rounded-lg flex items-center justify-center">
              <Users size={24} className="text-white" />
            </div>
            <div>
              <h1 className="font-poppins font-bold text-xl text-[#0B0F1A] dark:text-white">
                EduPortal
              </h1>
              <p className="font-inter text-xs text-[#64748B] dark:text-[#9CA3AF]">
                Instructor Dashboard
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-[#805EFF] hover:bg-[#7350E6] text-white font-inter font-medium text-sm rounded-lg transition-colors"
            >
              <Plus size={18} />
              Create Course
            </button>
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
        <div className="grid md:grid-cols-3 gap-6 mb-8">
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
              <div className="w-12 h-12 bg-[#DDF7F5] dark:bg-[#1A2F2B] rounded-lg flex items-center justify-center">
                <CheckCircle size={24} className="text-[#30C4B5]" />
              </div>
            </div>
            <h3 className="font-poppins font-bold text-2xl text-[#0B0F1A] dark:text-white mb-1">
              {courses.filter((c) => c.status === "approved").length}
            </h3>
            <p className="font-inter text-sm text-[#64748B] dark:text-[#9CA3AF]">
              Approved Courses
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
        </div>

        {/* Courses List */}
        <div>
          <h2 className="font-poppins font-bold text-2xl text-[#0B0F1A] dark:text-white mb-4">
            My Courses
          </h2>

          {courses.length === 0 ? (
            <div className="bg-white dark:bg-[#1E1E1E] rounded-xl p-12 border border-[#E7ECF3] dark:border-[#2A2A2A] text-center">
              <div className="w-16 h-16 bg-[#F7F9FC] dark:bg-[#262626] rounded-lg flex items-center justify-center mx-auto mb-4">
                <BookOpen
                  size={32}
                  className="text-[#64748B] dark:text-[#9CA3AF]"
                />
              </div>
              <h3 className="font-poppins font-semibold text-lg text-[#0B0F1A] dark:text-white mb-2">
                No courses yet
              </h3>
              <p className="font-inter text-sm text-[#64748B] dark:text-[#9CA3AF] mb-4">
                Create your first course to get started
              </p>
              <button
                onClick={() => setShowCreateModal(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#805EFF] hover:bg-[#7350E6] text-white font-inter font-medium text-sm rounded-lg transition-colors"
              >
                <Plus size={18} />
                Create Course
              </button>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {courses.map((course) => (
                <div
                  key={course.id}
                  className="bg-white dark:bg-[#1E1E1E] rounded-xl overflow-hidden border border-[#E7ECF3] dark:border-[#2A2A2A] hover:shadow-lg transition-shadow"
                >
                  {course.thumbnail && (
                    <img
                      src={course.thumbnail}
                      alt={course.title}
                      className="w-full h-40 object-cover"
                    />
                  )}
                  <div className="p-5">
                    <div className="flex items-center gap-2 mb-3">
                      {getStatusBadge(course.status)}
                      {course.difficulty_level && (
                        <span className="px-2 py-1 rounded text-xs font-inter font-medium bg-[#F7F9FC] dark:bg-[#262626] text-[#64748B] dark:text-[#9CA3AF]">
                          {course.difficulty_level}
                        </span>
                      )}
                    </div>

                    <h3 className="font-poppins font-semibold text-lg text-[#0B0F1A] dark:text-white mb-2 line-clamp-2">
                      {course.title}
                    </h3>
                    <p className="font-inter text-sm text-[#64748B] dark:text-[#9CA3AF] mb-4 line-clamp-2">
                      {course.description}
                    </p>

                    <div className="flex items-center gap-2">
                      <button className="flex-1 px-4 py-2 bg-[#805EFF] hover:bg-[#7350E6] text-white font-inter font-medium text-sm rounded-lg transition-colors">
                        Manage
                      </button>
                      <button className="px-4 py-2 border border-[#E7ECF3] dark:border-[#2A2A2A] hover:bg-[#F7F9FC] dark:hover:bg-[#262626] text-[#64748B] dark:text-[#9CA3AF] font-inter font-medium text-sm rounded-lg transition-colors">
                        Edit
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Create Course Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-[#1E1E1E] rounded-xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-[#E7ECF3] dark:border-[#2A2A2A]">
            <h2 className="font-poppins font-bold text-2xl text-[#0B0F1A] dark:text-white mb-6">
              Create New Course
            </h2>

            <form onSubmit={handleCreateCourse} className="space-y-5">
              <div>
                <label className="block font-inter font-medium text-sm text-[#0B0F1A] dark:text-white mb-2">
                  Course Title *
                </label>
                <input
                  type="text"
                  required
                  value={newCourse.title}
                  onChange={(e) =>
                    setNewCourse({ ...newCourse, title: e.target.value })
                  }
                  className="w-full px-4 py-3 rounded-lg border border-[#E7ECF3] dark:border-[#2A2A2A] bg-white dark:bg-[#262626] text-[#0B0F1A] dark:text-white font-inter text-sm focus:outline-none focus:border-[#805EFF] transition-colors"
                  placeholder="e.g., Complete Web Development Bootcamp"
                />
              </div>

              <div>
                <label className="block font-inter font-medium text-sm text-[#0B0F1A] dark:text-white mb-2">
                  Description
                </label>
                <textarea
                  value={newCourse.description}
                  onChange={(e) =>
                    setNewCourse({ ...newCourse, description: e.target.value })
                  }
                  rows={4}
                  className="w-full px-4 py-3 rounded-lg border border-[#E7ECF3] dark:border-[#2A2A2A] bg-white dark:bg-[#262626] text-[#0B0F1A] dark:text-white font-inter text-sm focus:outline-none focus:border-[#805EFF] transition-colors resize-none"
                  placeholder="Describe what students will learn..."
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-inter font-medium text-sm text-[#0B0F1A] dark:text-white mb-2">
                    Category
                  </label>
                  <input
                    type="text"
                    value={newCourse.category}
                    onChange={(e) =>
                      setNewCourse({ ...newCourse, category: e.target.value })
                    }
                    className="w-full px-4 py-3 rounded-lg border border-[#E7ECF3] dark:border-[#2A2A2A] bg-white dark:bg-[#262626] text-[#0B0F1A] dark:text-white font-inter text-sm focus:outline-none focus:border-[#805EFF] transition-colors"
                    placeholder="e.g., Web Development"
                  />
                </div>

                <div>
                  <label className="block font-inter font-medium text-sm text-[#0B0F1A] dark:text-white mb-2">
                    Difficulty Level
                  </label>
                  <select
                    value={newCourse.difficulty_level}
                    onChange={(e) =>
                      setNewCourse({
                        ...newCourse,
                        difficulty_level: e.target.value,
                      })
                    }
                    className="w-full px-4 py-3 rounded-lg border border-[#E7ECF3] dark:border-[#2A2A2A] bg-white dark:bg-[#262626] text-[#0B0F1A] dark:text-white font-inter text-sm focus:outline-none focus:border-[#805EFF] transition-colors"
                  >
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-inter font-medium text-sm text-[#0B0F1A] dark:text-white mb-2">
                  Thumbnail URL
                </label>
                <input
                  type="url"
                  value={newCourse.thumbnail}
                  onChange={(e) =>
                    setNewCourse({ ...newCourse, thumbnail: e.target.value })
                  }
                  className="w-full px-4 py-3 rounded-lg border border-[#E7ECF3] dark:border-[#2A2A2A] bg-white dark:bg-[#262626] text-[#0B0F1A] dark:text-white font-inter text-sm focus:outline-none focus:border-[#805EFF] transition-colors"
                  placeholder="https://example.com/image.jpg"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  disabled={creating}
                  className="flex-1 px-6 py-3 bg-[#805EFF] hover:bg-[#7350E6] text-white font-inter font-semibold text-sm rounded-lg transition-colors disabled:opacity-50"
                >
                  {creating ? "Creating..." : "Create Course"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-6 py-3 border border-[#E7ECF3] dark:border-[#2A2A2A] hover:bg-[#F7F9FC] dark:hover:bg-[#262626] text-[#0B0F1A] dark:text-white font-inter font-semibold text-sm rounded-lg transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
