import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

// Get all courses (admin only)
export async function GET() {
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

    const courses = await sql`
      SELECT c.*, up.full_name as instructor_name
      FROM courses c
      LEFT JOIN user_profiles up ON c.instructor_id = up.user_id
      ORDER BY c.created_at DESC
    `;

    return Response.json({ courses });
  } catch (err) {
    console.error("GET /api/admin/courses error:", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
