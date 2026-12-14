import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";
import {
  getDevProfile,
  listDevCourses,
  listDevEnrollments,
  saveDevEnrollment,
} from "@/app/api/utils/dev-data";

// Get student's enrollments
export async function GET() {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    const hasDatabase = Boolean(process.env.DATABASE_URL);

    if (!hasDatabase) {
      const [allEnrollments, allCourses] = await Promise.all([
        listDevEnrollments(),
        listDevCourses(),
      ]);

      const studentEnrollments = allEnrollments
        .filter((enrollment) => enrollment.student_id === session.user.id)
        .sort((a, b) => String(b.enrolled_at || "").localeCompare(String(a.enrolled_at || "")));

      const enrollments = await Promise.all(
        studentEnrollments.map(async (enrollment) => {
          const course = allCourses.find(
            (courseItem) => String(courseItem.id) === String(enrollment.course_id),
          );
          const instructorProfile = course?.instructor_id
            ? await getDevProfile(course.instructor_id)
            : null;

          return {
            ...enrollment,
            title: course?.title || "Untitled Course",
            description: course?.description || null,
            thumbnail: course?.thumbnail || null,
            total_lessons: course?.total_lessons || 0,
            instructor_name:
              course?.instructor_name || instructorProfile?.full_name || "Instructor",
          };
        }),
      );

      return Response.json({ enrollments });
    }

    const enrollments = await sql`
      SELECT e.*, c.title, c.description, c.thumbnail, c.total_lessons,
             up.full_name as instructor_name
      FROM enrollments e
      JOIN courses c ON e.course_id = c.id
      LEFT JOIN user_profiles up ON c.instructor_id = up.user_id
      WHERE e.student_id = ${session.user.id}
      ORDER BY e.enrolled_at DESC
    `;

    return Response.json({ enrollments });
  } catch (err) {
    console.error("GET /api/enrollments error:", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// Enroll in a course (student only)
export async function POST(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    const hasDatabase = Boolean(process.env.DATABASE_URL);

    const body = await request.json();
    const { course_id } = body;

    if (!course_id) {
      return Response.json({ error: "Course ID is required" }, { status: 400 });
    }

    if (!hasDatabase) {
      const profile = await getDevProfile(session.user.id);
      if (!profile || profile.role !== "student") {
        return Response.json(
          { error: "Forbidden - Student access required" },
          { status: 403 },
        );
      }

      const allCourses = await listDevCourses();
      const course = allCourses.find((courseItem) => String(courseItem.id) === String(course_id));
      if (!course) {
        return Response.json({ error: "Course not found" }, { status: 404 });
      }

      if (course.status !== "approved") {
        return Response.json(
          { error: "Course is not available for enrollment" },
          { status: 400 },
        );
      }

      const allEnrollments = await listDevEnrollments();
      const existing = allEnrollments.find(
        (enrollment) =>
          enrollment.student_id === session.user.id &&
          String(enrollment.course_id) === String(course_id),
      );
      if (existing) {
        return Response.json(
          { error: "Already enrolled in this course" },
          { status: 400 },
        );
      }

      const now = new Date().toISOString();
      const enrollment = {
        id: crypto.randomUUID(),
        student_id: session.user.id,
        course_id,
        progress: 0,
        enrolled_at: now,
        updated_at: now,
      };
      await saveDevEnrollment(enrollment);
      return Response.json({ enrollment });
    }

    // Check if user is student
    const profile = await sql`
      SELECT role FROM user_profiles WHERE user_id = ${session.user.id} LIMIT 1
    `;

    if (!profile[0] || profile[0].role !== "student") {
      return Response.json(
        { error: "Forbidden - Student access required" },
        { status: 403 },
      );
    }

    // Check if course exists and is approved
    const course = await sql`
      SELECT status FROM courses WHERE id = ${course_id} LIMIT 1
    `;

    if (course.length === 0) {
      return Response.json({ error: "Course not found" }, { status: 404 });
    }

    if (course[0].status !== "approved") {
      return Response.json(
        { error: "Course is not available for enrollment" },
        { status: 400 },
      );
    }

    // Check if already enrolled
    const existing = await sql`
      SELECT id FROM enrollments 
      WHERE student_id = ${session.user.id} AND course_id = ${course_id}
      LIMIT 1
    `;

    if (existing.length > 0) {
      return Response.json(
        { error: "Already enrolled in this course" },
        { status: 400 },
      );
    }

    const result = await sql`
      INSERT INTO enrollments (student_id, course_id)
      VALUES (${session.user.id}, ${course_id})
      RETURNING *
    `;

    // Log activity
    await sql`
      INSERT INTO activity_logs (user_id, action, entity_type, entity_id)
      VALUES (${session.user.id}, 'enroll_course', 'enrollment', ${result[0].id})
    `;

    return Response.json({ enrollment: result[0] });
  } catch (err) {
    console.error("POST /api/enrollments error:", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
