import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { clubName, university, contactName, contactEmail, message } = body;

    if (!clubName || !university || !contactName || !contactEmail) {
      return NextResponse.json(
        { error: "All required fields must be filled" },
        { status: 400 }
      );
    }

    const { error } = await supabaseAdmin.from("join_requests").insert({
      club_name: clubName,
      university,
      contact_name: contactName,
      contact_email: contactEmail,
      message: message || null,
    });

    if (error) {
      return NextResponse.json(
        { error: "Failed to submit request" },
        { status: 500 }
      );
    }

    return NextResponse.json({ message: "Join request submitted successfully" });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
