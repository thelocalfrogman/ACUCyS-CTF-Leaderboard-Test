import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

// Must be dynamic — this route queries the database at request time.
// Without this, Next.js statically caches the response at build time
// (when no DB connection exists), returning an empty teams array forever.
export const dynamic = "force-dynamic";

export async function GET() {
  const { data: teams, error } = await supabaseAdmin
    .from("teams")
    .select("id, name, university")
    .eq("is_active", true)
    .order("name");

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ teams });
}
