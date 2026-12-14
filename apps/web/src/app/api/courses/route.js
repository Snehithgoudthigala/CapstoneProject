import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";
import { getDevProfile, listDevCourses, saveDevCourse } from "@/app/api/utils/dev-data";

// Get all approved courses or instructor's courses
export async function GET(request) {
  try {
    const session = await auth();
    const url = new URL(request.url);
    const myCoursesOnly = url.searchParams.get("my_courses") === "true";
    const hasDatabase = Boolean(process.env.DATABASE_URL);

    if (!hasDatabase) {
      const allCourses = await listDevCourses();

      if (myCoursesOnly) {
        if (!session || !session.user?.id) {
          return Response.json({ error: "Unauthorized" }, { status: 401 });
        }

        const profile = await getDevProfile(session.user.id);
        if (!profile || profile.role !== "instructor") {
          return Response.json({ error: "Forbidden" }, { status: 403 });
        }

        const courses = allCourses
          .filter((course) => course.instructor_id === session.user.id)
          .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));

        return Response.json({ courses });
      }

      const courses = allCourses
        .filter((course) => course.status === "approved")
        .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));

      return Response.json({ courses });
    }

    if (myCoursesOnly) {
      // Get instructor's courses
      if (!session || !session.user?.id) {
        return Response.json({ error: "Unauthorized" }, { status: 401 });
      }

      // Check if user is instructor
      const profile = await sql`
        SELECT role FROM user_profiles WHERE user_id = ${session.user.id} LIMIT 1
      `;

      if (!profile[0] || profile[0].role !== "instructor") {
        return Response.json({ error: "Forbidden" }, { status: 403 });
      }

      const courses = await sql`
        SELECT c.*, up.full_name as instructor_name
        FROM courses c
        LEFT JOIN user_profiles up ON c.instructor_id = up.user_id
        WHERE c.instructor_id = ${session.user.id}
        ORDER BY c.created_at DESC
      `;

      return Response.json({ courses });
    } else {
      // Get all approved courses (public)
      const courses = await sql`
        SELECT c.*, up.full_name as instructor_name
        FROM courses c
        LEFT JOIN user_profiles up ON c.instructor_id = up.user_id
        WHERE c.status = 'approved'
        ORDER BY c.created_at DESC
      `;

      return Response.json({ courses });
    }
  } catch (err) {
    console.error("GET /api/courses error:", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// Create a new course (instructor only)
export async function POST(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    const hasDatabase = Boolean(process.env.DATABASE_URL);

    const body = await request.json();
    const {
      title,
      description,
      category,
      difficulty_level,
      thumbnail,
      total_lessons,
    } = body;

    if (!title) {
      return Response.json({ error: "Title is required" }, { status: 400 });
    }

    if (!hasDatabase) {
      const profile = await getDevProfile(session.user.id);
      if (!profile || profile.role !== "instructor") {
        return Response.json(
          { error: "Forbidden - Instructor access required" },
          { status: 403 },
        );
      }

      const now = new Date().toISOString();
      const course = {
        id: crypto.randomUUID(),
        title,
        description: description || null,
        instructor_id: session.user.id,
        instructor_name: profile.full_name || session.user.name || "Instructor",
        category: category || null,
        difficulty_level: difficulty_level || "beginner",
        thumbnail: thumbnail || null,
        total_lessons: total_lessons || 0,
        status: "pending",
        created_at: now,
        updated_at: now,
      };

      await saveDevCourse(course);
      return Response.json({ course });
    }

    // Check if user is instructor
    const profile = await sql`
      SELECT role FROM user_profiles WHERE user_id = ${session.user.id} LIMIT 1
    `;

    if (!profile[0] || profile[0].role !== "instructor") {
      return Response.json(
        { error: "Forbidden - Instructor access required" },
        { status: 403 },
      );
    }

    const result = await sql`
      INSERT INTO courses (
        title, description, instructor_id, category, difficulty_level, 
        thumbnail, total_lessons, status
      )
      VALUES (
        ${title}, ${description || null}, ${session.user.id}, ${category || null}, 
        ${difficulty_level || "beginner"}, ${thumbnail || null}, ${total_lessons || 0}, 'pending'
      )
      RETURNING *
    `;

    // Log activity
    await sql`
      INSERT INTO activity_logs (user_id, action, entity_type, entity_id)
      VALUES (${session.user.id}, 'create_course', 'course', ${result[0].id})
    `;

    return Response.json({ course: result[0] });
  } catch (err) {
    console.error("POST /api/courses error:", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
