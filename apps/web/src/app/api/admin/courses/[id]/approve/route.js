import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

// Approve or reject a course (admin only)
export async function POST(request, { params }) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Check if user is admin
    const profile = await sql`
      SELECT role FROM user_profiles WHERE user_id = ${session.user.id} LIMIT 1
    `;

    if (!profile[0] || profile[0].role !== "admin") {
      return Response.json(
        { error: "Forbidden - Admin access required" },
        { status: 403 },
      );
    }

    const { id } = params;
    const body = await request.json();
    const { status } = body;

    if (!status || !["approved", "rejected"].includes(status)) {
      return Response.json(
        { error: "Invalid status. Must be 'approved' or 'rejected'" },
        { status: 400 },
      );
    }

    const result = await sql`
      UPDATE courses 
      SET status = ${status}, updated_at = CURRENT_TIMESTAMP
      WHERE id = ${id}
      RETURNING *
    `;

    if (result.length === 0) {
      return Response.json({ error: "Course not found" }, { status: 404 });
    }

    // Log activity
    await sql`
      INSERT INTO activity_logs (user_id, action, entity_type, entity_id)
      VALUES (${session.user.id}, ${`course_${status}`}, 'course', ${id})
    `;

    return Response.json({ course: result[0] });
  } catch (err) {
    console.error("POST /api/admin/courses/[id]/approve error:", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
