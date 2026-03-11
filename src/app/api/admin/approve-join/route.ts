import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { verifyAdmin } from "@/lib/admin-auth";
import bcrypt from "bcryptjs";
import crypto from "crypto";

/**
 * One-click approve a join request:
 * 1. Generate a secure random passphrase
 * 2. Create the team in the teams table
 * 3. Mark the join request as approved
 * 4. Return the passphrase so the admin can share it with the club
 */
export async function POST(request: NextRequest) {
  const auth = await verifyAdmin(request);
  if (!auth.authorized) return auth.response;

  try {
    const body = await request.json();
    const { joinRequestId, action } = body;

    if (!joinRequestId || !["approved", "rejected"].includes(action)) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    // Fetch the join request
    const { data: joinRequest, error: fetchError } = await supabaseAdmin
      .from("join_requests")
      .select("*")
      .eq("id", joinRequestId)
      .single();

    if (fetchError || !joinRequest) {
      return NextResponse.json(
        { error: "Join request not found" },
        { status: 404 }
      );
    }

    if (joinRequest.status !== "pending") {
      return NextResponse.json(
        { error: "Join request already processed" },
        { status: 400 }
      );
    }

    // Update join request status
    await supabaseAdmin
      .from("join_requests")
      .update({ status: action })
      .eq("id", joinRequestId);

    if (action === "rejected") {
      return NextResponse.json({ message: "Join request rejected" });
    }

    // Generate a secure passphrase (4 random words-style hex segments)
    const passphrase = [
      crypto.randomBytes(3).toString("hex"),
      crypto.randomBytes(3).toString("hex"),
      crypto.randomBytes(3).toString("hex"),
      crypto.randomBytes(3).toString("hex"),
    ].join("-");

    const passphraseHash = await bcrypt.hash(passphrase, 12);

    // Create the team
    const { error: insertError } = await supabaseAdmin.from("teams").insert({
      name: joinRequest.club_name,
      university: joinRequest.university,
      contact_email: joinRequest.contact_email,
      passphrase_hash: passphraseHash,
    });

    if (insertError) {
      return NextResponse.json(
        { error: "Failed to create team: " + insertError.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: "Team created successfully",
      passphrase,
      teamName: joinRequest.club_name,
      contactEmail: joinRequest.contact_email,
    });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
