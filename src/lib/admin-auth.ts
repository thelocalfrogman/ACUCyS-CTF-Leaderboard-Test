import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

const ADMIN_EMAILS = (process.env.ADMIN_EMAILS || "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);

/**
 * Verify that the request comes from an authenticated admin user.
 *
 * Expects an Authorization header with a Supabase Auth JWT:
 *   Authorization: Bearer <access_token>
 *
 * The token is verified server-side via supabase.auth.getUser() which
 * calls the Supabase Auth API to validate the JWT signature and expiry.
 * The user's email is then checked against the ADMIN_EMAILS allowlist.
 */
export async function verifyAdmin(
  request: NextRequest
): Promise<{ authorized: true; userId: string } | { authorized: false; response: NextResponse }> {
  const authHeader = request.headers.get("authorization");

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return {
      authorized: false,
      response: NextResponse.json(
        { error: "Missing authorization header" },
        { status: 401 }
      ),
    };
  }

  const token = authHeader.replace("Bearer ", "");

  // Verify JWT server-side — this calls Supabase Auth API to validate
  // the token signature, expiry, and returns the user if valid
  const {
    data: { user },
    error,
  } = await supabaseAdmin.auth.getUser(token);

  if (error || !user) {
    return {
      authorized: false,
      response: NextResponse.json(
        { error: "Invalid or expired token" },
        { status: 401 }
      ),
    };
  }

  // Check email against admin allowlist
  if (ADMIN_EMAILS.length > 0 && !ADMIN_EMAILS.includes(user.email?.toLowerCase() || "")) {
    return {
      authorized: false,
      response: NextResponse.json(
        { error: "Not authorized as admin" },
        { status: 403 }
      ),
    };
  }

  return { authorized: true, userId: user.id };
}
