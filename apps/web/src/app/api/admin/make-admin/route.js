import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

/**
 * This route allows creating the first admin user.
 * IMPORTANT: This route should be deleted after creating your first admin user
 * in both development and production environments.
 *
 * To use: Sign up for an account, then navigate to /promote-admin page
 */
export async function POST() {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Update user profile to admin
    const result = await sql`
      UPDATE user_profiles 
      SET role = 'admin', updated_at = CURRENT_TIMESTAMP
      WHERE user_id = ${session.user.id}
      RETURNING *
    `;

    if (result.length === 0) {
      return Response.json({ error: "Profile not found" }, { status: 404 });
    }

    // Log activity
    await sql`
      INSERT INTO activity_logs (user_id, action, entity_type, entity_id)
      VALUES (${session.user.id}, 'promote_to_admin', 'user_profile', ${result[0].id})
    `;

    return Response.json({
      success: true,
      message: "User promoted to admin successfully",
      profile: result[0],
    });
  } catch (err) {
    console.error("POST /api/admin/make-admin error:", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
