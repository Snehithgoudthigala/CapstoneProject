import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

// Get all users (admin only)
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

    const users = await sql`
      SELECT up.*, au.email, au.created_at as account_created_at
      FROM user_profiles up
      LEFT JOIN auth_users au ON up.user_id = au.id
      ORDER BY up.created_at DESC
    `;

    return Response.json({ users });
  } catch (err) {
    console.error("GET /api/admin/users error:", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
