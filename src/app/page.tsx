import LeaderboardTable from "@/components/LeaderboardTable";
import { supabaseAdmin } from "@/lib/supabase";

export const revalidate = 60;

async function getLeaderboard() {
  const { data: teams, error } = await supabaseAdmin
    .from("teams")
    .select("id, name, university, total_score")
    .eq("is_active", true)
    .order("total_score", { ascending: false });

  if (error || !teams) return [];

  const teamsWithSubmissions = await Promise.all(
    teams.map(async (team) => {
      const { data: submissions } = await supabaseAdmin
        .from("submissions")
        .select(
          "id, ctf_name, ctf_url, placement, total_teams, weighted_score, submitted_at"
        )
        .eq("team_id", team.id)
        .eq("status", "verified")
        .order("submitted_at", { ascending: false });

      return {
        ...team,
        verified_count: submissions?.length || 0,
        submissions: submissions || [],
      };
    })
  );

  return teamsWithSubmissions;
}

export default async function Home() {
  const teams = await getLeaderboard();

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          University CTF Leaderboard
        </h1>
        <p className="mt-2 text-gray-500">
          Tracking CTF performance across Australian university cyber clubs.
          Scores are weighted by placement, score proximity, and event size.
        </p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
        <LeaderboardTable teams={teams} />
      </div>

      <div className="mt-6 text-center text-sm text-gray-400 space-y-1">
        <p>
          Want to see your team here?{" "}
          <a href="/join" className="text-accent hover:underline">
            Join the leaderboard
          </a>{" "}
          or{" "}
          <a href="/submit" className="text-accent hover:underline">
            submit your CTF scores
          </a>
          .
        </p>
        <p>
          <a href="/submit#scoring" className="text-accent hover:underline">
            How does the CTF score weighing work?
          </a>
        </p>
      </div>
    </div>
  );
}
