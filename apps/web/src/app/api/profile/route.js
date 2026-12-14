import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";
import { getDevProfile, saveDevProfile } from "@/app/api/utils/dev-data";

// Get current user profile
export async function GET() {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    if (!process.env.DATABASE_URL) {
      const profile = await getDevProfile(userId);
      return Response.json({ profile, user: session.user });
    }

    const rows = await sql`
      SELECT * FROM user_profiles 
      WHERE user_id = ${userId} 
      LIMIT 1
    `;

    const profile = rows?.[0] || null;
    return Response.json({ profile, user: session.user });
  } catch (err) {
    console.error("GET /api/profile error:", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// Create user profile (for onboarding)
export async function POST(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const body = await request.json();
    const { full_name, role } = body;

    if (!full_name || !role) {
      return Response.json(
        { error: "Full name and role are required" },
        { status: 400 },
      );
    }

    if (!["student", "instructor", "admin"].includes(role)) {
      return Response.json({ error: "Invalid role" }, { status: 400 });
    }

    if (!process.env.DATABASE_URL) {
      const existing = await getDevProfile(userId);
      if (existing) {
        return Response.json(
          { error: "Profile already exists" },
          { status: 400 },
        );
      }

      const profile = {
        id: userId,
        user_id: userId,
        full_name,
        role,
        profile_image: session.user.image || null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      await saveDevProfile(profile);
      return Response.json({ profile });
    }

    // Check if profile already exists
    const existing = await sql`
      SELECT id FROM user_profiles WHERE user_id = ${userId} LIMIT 1
    `;

    if (existing.length > 0) {
      return Response.json(
        { error: "Profile already exists" },
        { status: 400 },
      );
    }

    const result = await sql`
      INSERT INTO user_profiles (user_id, full_name, role, profile_image)
      VALUES (${userId}, ${full_name}, ${role}, ${session.user.image || null})
      RETURNING *
    `;

    return Response.json({ profile: result[0] });
  } catch (err) {
    console.error("POST /api/profile error:", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// Update user profile
export async function PUT(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const body = await request.json();
    const { full_name, bio, profile_image } = body;

    if (!process.env.DATABASE_URL) {
      const existingProfile = await getDevProfile(userId);
      if (!existingProfile) {
        return Response.json({ error: "Profile not found" }, { status: 404 });
      }

      const updatedProfile = {
        ...existingProfile,
        ...(full_name ? { full_name } : {}),
        ...(bio !== undefined ? { bio } : {}),
        ...(profile_image !== undefined ? { profile_image } : {}),
        updated_at: new Date().toISOString(),
      };
      await saveDevProfile(updatedProfile);
      return Response.json({ profile: updatedProfile });
    }

    const setClauses = [];
    const values = [];
    let paramIndex = 1;

    if (full_name) {
      setClauses.push(`full_name = $${paramIndex}`);
      values.push(full_name);
      paramIndex++;
    }

    if (bio !== undefined) {
      setClauses.push(`bio = $${paramIndex}`);
      values.push(bio);
      paramIndex++;
    }

    if (profile_image !== undefined) {
      setClauses.push(`profile_image = $${paramIndex}`);
      values.push(profile_image);
      paramIndex++;
    }

    setClauses.push(`updated_at = CURRENT_TIMESTAMP`);

    if (setClauses.length === 1) {
      return Response.json({ error: "No fields to update" }, { status: 400 });
    }

    values.push(userId);
    const query = `UPDATE user_profiles SET ${setClauses.join(", ")} WHERE user_id = $${paramIndex} RETURNING *`;

    const result = await sql(query, values);

    if (result.length === 0) {
      return Response.json({ error: "Profile not found" }, { status: 404 });
    }

    return Response.json({ profile: result[0] });
  } catch (err) {
    console.error("PUT /api/profile error:", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
