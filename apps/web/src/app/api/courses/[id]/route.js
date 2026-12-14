import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";
import { getDevProfile, listDevCourses } from "@/app/api/utils/dev-data";

// Get single course
export async function GET(request, { params }) {
  try {
    const { id } = params;
    const hasDatabase = Boolean(process.env.DATABASE_URL);

    if (!hasDatabase) {
      const allCourses = await listDevCourses();
      const course = allCourses.find((item) => item.id === id);

      if (!course) {
        return Response.json({ error: "Course not found" }, { status: 404 });
      }

      const instructorProfile = course.instructor_id
        ? await getDevProfile(course.instructor_id)
        : null;

      return Response.json({
        course: {
          ...course,
          instructor_name:
            course.instructor_name || instructorProfile?.full_name || "Instructor",
          instructor_bio: instructorProfile?.bio || null,
        },
        materials: [],
      });
    }

    const courses = await sql`
      SELECT c.*, up.full_name as instructor_name, up.bio as instructor_bio
      FROM courses c
      LEFT JOIN user_profiles up ON c.instructor_id = up.user_id
      WHERE c.id = ${id}
      LIMIT 1
    `;

    if (courses.length === 0) {
      return Response.json({ error: "Course not found" }, { status: 404 });
    }

    // Get course materials
    const materials = await sql`
      SELECT * FROM course_materials
      WHERE course_id = ${id}
      ORDER BY order_index ASC
    `;

    return Response.json({ course: courses[0], materials });
  } catch (err) {
    console.error("GET /api/courses/[id] error:", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// Update course (instructor only, own courses)
export async function PUT(request, { params }) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = params;
    const body = await request.json();

    // Check if course belongs to instructor
    const courseCheck = await sql`
      SELECT instructor_id FROM courses WHERE id = ${id} LIMIT 1
    `;

    if (courseCheck.length === 0) {
      return Response.json({ error: "Course not found" }, { status: 404 });
    }

    if (courseCheck[0].instructor_id !== session.user.id) {
      return Response.json(
        { error: "Forbidden - Not your course" },
        { status: 403 },
      );
    }

    const {
      title,
      description,
      category,
      difficulty_level,
      thumbnail,
      total_lessons,
    } = body;

    const setClauses = [];
    const values = [];
    let paramIndex = 1;

    if (title) {
      setClauses.push(`title = $${paramIndex}`);
      values.push(title);
      paramIndex++;
    }

    if (description !== undefined) {
      setClauses.push(`description = $${paramIndex}`);
      values.push(description);
      paramIndex++;
    }

    if (category !== undefined) {
      setClauses.push(`category = $${paramIndex}`);
      values.push(category);
      paramIndex++;
    }

    if (difficulty_level) {
      setClauses.push(`difficulty_level = $${paramIndex}`);
      values.push(difficulty_level);
      paramIndex++;
    }

    if (thumbnail !== undefined) {
      setClauses.push(`thumbnail = $${paramIndex}`);
      values.push(thumbnail);
      paramIndex++;
    }

    if (total_lessons !== undefined) {
      setClauses.push(`total_lessons = $${paramIndex}`);
      values.push(total_lessons);
      paramIndex++;
    }

    setClauses.push(`updated_at = CURRENT_TIMESTAMP`);

    if (setClauses.length === 1) {
      return Response.json({ error: "No fields to update" }, { status: 400 });
    }

    values.push(id);
    const query = `UPDATE courses SET ${setClauses.join(", ")} WHERE id = $${paramIndex} RETURNING *`;

    const result = await sql(query, values);

    return Response.json({ course: result[0] });
  } catch (err) {
    console.error("PUT /api/courses/[id] error:", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// Delete course (instructor only, own courses)
export async function DELETE(request, { params }) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = params;

    // Check if course belongs to instructor
    const courseCheck = await sql`
      SELECT instructor_id FROM courses WHERE id = ${id} LIMIT 1
    `;

    if (courseCheck.length === 0) {
      return Response.json({ error: "Course not found" }, { status: 404 });
    }

    if (courseCheck[0].instructor_id !== session.user.id) {
      return Response.json(
        { error: "Forbidden - Not your course" },
        { status: 403 },
      );
    }

    await sql`DELETE FROM courses WHERE id = ${id}`;

    return Response.json({ success: true });
  } catch (err) {
    console.error("DELETE /api/courses/[id] error:", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
