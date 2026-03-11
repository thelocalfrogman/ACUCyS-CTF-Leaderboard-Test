import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { verifyAdmin } from "@/lib/admin-auth";
import bcrypt from "bcryptjs";

export async function GET(request: NextRequest) {
  const auth = await verifyAdmin(request);
  if (!auth.authorized) return auth.response;

  const { data: teams, error } = await supabaseAdmin
    .from("teams")
    .select("id, name, university, contact_email, is_active, total_score, created_at")
    .order("name");

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ teams });
}

export async function POST(request: NextRequest) {
  const auth = await verifyAdmin(request);
  if (!auth.authorized) return auth.response;

  try {
    const body = await request.json();
    const { name, university, contactEmail, passphrase } = body;

    if (!name || !university || !contactEmail || !passphrase) {
      return NextResponse.json(
        { error: "All fields are required" },
        { status: 400 }
      );
    }

    const passphraseHash = await bcrypt.hash(passphrase, 12);

    const { error } = await supabaseAdmin.from("teams").insert({
      name,
      university,
      contact_email: contactEmail,
      passphrase_hash: passphraseHash,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ message: "Team created successfully" });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
