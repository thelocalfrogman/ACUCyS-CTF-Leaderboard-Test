import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { calculateWeightedScore } from "@/lib/scoring";
import bcrypt from "bcryptjs";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();

    const teamId = formData.get("teamId") as string;
    const passphrase = formData.get("passphrase") as string;
    const ctfName = formData.get("ctfName") as string;
    const ctfUrl = (formData.get("ctfUrl") as string) || null;
    const placement = Number(formData.get("placement"));
    const totalTeams = Number(formData.get("totalTeams"));
    const teamScore = Number(formData.get("teamScore"));
    const firstPlaceScore = Number(formData.get("firstPlaceScore"));
    const numParticipants = Number(formData.get("numParticipants"));

    // Validate required fields
    if (!teamId || !passphrase || !ctfName || !placement || !totalTeams || !teamScore || !firstPlaceScore || !numParticipants) {
      return NextResponse.json(
        { error: "All required fields must be filled" },
        { status: 400 }
      );
    }

    if (placement > totalTeams) {
      return NextResponse.json(
        { error: "Placement cannot be greater than total teams" },
        { status: 400 }
      );
    }

    if (teamScore > firstPlaceScore) {
      return NextResponse.json(
        { error: "Your score cannot be greater than 1st place score" },
        { status: 400 }
      );
    }

    // Verify team and passphrase
    const { data: team, error: teamError } = await supabaseAdmin
      .from("teams")
      .select("id, passphrase_hash")
      .eq("id", teamId)
      .eq("is_active", true)
      .single();

    if (teamError || !team) {
      return NextResponse.json(
        { error: "Team not found or inactive" },
        { status: 404 }
      );
    }

    const passphraseValid = await bcrypt.compare(passphrase, team.passphrase_hash);
    if (!passphraseValid) {
      return NextResponse.json(
        { error: "Invalid passphrase" },
        { status: 401 }
      );
    }

    // Upload evidence files
    const evidenceUrls: string[] = [];
    const evidenceFiles = formData.getAll("evidence");

    for (const file of evidenceFiles) {
      if (file instanceof File && file.size > 0) {
        const ext = file.name.split(".").pop();
        const fileName = `${teamId}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

        const { error: uploadError } = await supabaseAdmin.storage
          .from("evidence")
          .upload(fileName, file, { contentType: file.type });

        if (uploadError) {
          return NextResponse.json(
            { error: `Failed to upload evidence file: ${uploadError.message}` },
            { status: 500 }
          );
        }

        const { data: urlData } = supabaseAdmin.storage
          .from("evidence")
          .getPublicUrl(fileName);
        evidenceUrls.push(urlData.publicUrl);
      }
    }

    if (evidenceUrls.length === 0) {
      return NextResponse.json(
        { error: "At least one evidence file is required" },
        { status: 400 }
      );
    }

    // Calculate weighted score
    const weightedScore = calculateWeightedScore({
      placement,
      totalTeams,
      teamScore,
      firstPlaceScore,
    });

    // Insert submission
    const { error: insertError } = await supabaseAdmin
      .from("submissions")
      .insert({
        team_id: teamId,
        ctf_name: ctfName,
        ctf_url: ctfUrl,
        placement,
        total_teams: totalTeams,
        team_score: teamScore,
        first_place_score: firstPlaceScore,
        num_participants: numParticipants,
        weighted_score: weightedScore,
        status: "pending",
        evidence_urls: evidenceUrls,
      });

    if (insertError) {
      return NextResponse.json(
        { error: "Failed to submit score" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: "Score submitted successfully",
      weightedScore,
    });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
