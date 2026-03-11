import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { verifyAdmin } from "@/lib/admin-auth";
import { sendDiscordNotification } from "@/lib/discord";

export async function POST(request: NextRequest) {
  const auth = await verifyAdmin(request);
  if (!auth.authorized) return auth.response;

  try {
    const body = await request.json();
    const { submissionId, action, reviewerNotes } = body;

    if (!submissionId || !["verified", "rejected"].includes(action)) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    // Update submission status
    const { data: submission, error: updateError } = await supabaseAdmin
      .from("submissions")
      .update({
        status: action,
        reviewed_at: new Date().toISOString(),
        reviewer_notes: reviewerNotes || null,
      })
      .eq("id", submissionId)
      .select("*, teams(name, university)")
      .single();

    if (updateError || !submission) {
      return NextResponse.json(
        { error: "Failed to update submission" },
        { status: 500 }
      );
    }

    // Recalculate team total score
    const { data: scoreData } = await supabaseAdmin.rpc(
      "recalculate_team_score",
      { p_team_id: submission.team_id }
    );

    const newTotal = scoreData || 0;

    // Send Discord notification for verified submissions
    if (action === "verified") {
      const team = submission.teams as { name: string; university: string };
      await sendDiscordNotification({
        clubName: team.name,
        university: team.university,
        ctfName: submission.ctf_name,
        placement: submission.placement,
        totalTeams: submission.total_teams,
        weightedScore: submission.weighted_score,
        newTotal,
      }).catch(console.error);
    }

    return NextResponse.json({
      message: `Submission ${action}`,
      newTotal,
    });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
