"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";

interface Submission {
  id: string;
  team_id: string;
  ctf_name: string;
  ctf_url: string | null;
  placement: number;
  total_teams: number;
  team_score: number;
  first_place_score: number;
  num_participants: number;
  weighted_score: number;
  status: string;
  evidence_urls: string[];
  submitted_at: string;
  reviewer_notes: string | null;
  teams: { name: string; university: string };
}

interface JoinRequest {
  id: string;
  club_name: string;
  university: string;
  contact_name: string;
  contact_email: string;
  message: string | null;
  status: string;
  created_at: string;
}

interface Team {
  id: string;
  name: string;
  university: string;
  contact_email: string;
  is_active: boolean;
  total_score: number;
}

function authHeaders(token: string) {
  return { Authorization: `Bearer ${token}` };
}

export default function AdminPage() {
  const router = useRouter();
  const [tab, setTab] = useState<"submissions" | "join" | "teams">(
    "submissions"
  );
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [joinRequests, setJoinRequests] = useState<JoinRequest[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [token, setToken] = useState("");
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // Passphrase modal
  const [passphraseModal, setPassphraseModal] = useState<{
    teamName: string;
    passphrase: string;
    contactEmail: string;
  } | null>(null);

  // New team form
  const [newTeamName, setNewTeamName] = useState("");
  const [newTeamUni, setNewTeamUni] = useState("");
  const [newTeamEmail, setNewTeamEmail] = useState("");
  const [newTeamPassphrase, setNewTeamPassphrase] = useState("");
  const [teamFormMessage, setTeamFormMessage] = useState("");

  const fetchData = useCallback(
    async (accessToken: string) => {
      setLoading(true);
      try {
        const headers = authHeaders(accessToken);

        const [subRes, joinRes, teamRes] = await Promise.all([
          fetch("/api/admin/submissions", { headers }),
          fetch("/api/admin/join-requests", { headers }),
          fetch("/api/admin/teams", { headers }),
        ]);

        if (subRes.status === 401 || subRes.status === 403) {
          sessionStorage.removeItem("adminToken");
          sessionStorage.removeItem("adminUser");
          router.push("/admin/login");
          return;
        }

        const [subData, joinData, teamData] = await Promise.all([
          subRes.json(),
          joinRes.json(),
          teamRes.json(),
        ]);

        setSubmissions(subData.submissions || []);
        setJoinRequests(joinData.requests || []);
        setTeams(teamData.teams || []);
      } catch {
        console.error("Failed to fetch admin data");
      } finally {
        setLoading(false);
      }
    },
    [router]
  );

  useEffect(() => {
    const storedToken = sessionStorage.getItem("adminToken");
    if (!storedToken) {
      router.push("/admin/login");
      return;
    }
    setToken(storedToken);
    fetchData(storedToken);
  }, [router, fetchData]);

  async function handleVerify(
    submissionId: string,
    action: "verified" | "rejected"
  ) {
    setActionLoading(submissionId);
    const notes = prompt(
      `Notes for this ${action === "verified" ? "approval" : "rejection"} (optional):`
    );

    await fetch("/api/admin/verify", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...authHeaders(token),
      },
      body: JSON.stringify({
        submissionId,
        action,
        reviewerNotes: notes || "",
      }),
    });

    setActionLoading(null);
    fetchData(token);
  }

  async function handleJoinAction(
    joinRequestId: string,
    action: "approved" | "rejected"
  ) {
    setActionLoading(joinRequestId);

    const res = await fetch("/api/admin/approve-join", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...authHeaders(token),
      },
      body: JSON.stringify({ joinRequestId, action }),
    });

    const data = await res.json();

    if (res.ok && action === "approved" && data.passphrase) {
      // Show the passphrase to the admin so they can share it with the club
      setPassphraseModal({
        teamName: data.teamName,
        passphrase: data.passphrase,
        contactEmail: data.contactEmail,
      });
    }

    setActionLoading(null);
    fetchData(token);
  }

  async function handleCreateTeam(e: React.FormEvent) {
    e.preventDefault();
    setTeamFormMessage("");

    const res = await fetch("/api/admin/teams", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...authHeaders(token),
      },
      body: JSON.stringify({
        name: newTeamName,
        university: newTeamUni,
        contactEmail: newTeamEmail,
        passphrase: newTeamPassphrase,
      }),
    });

    const data = await res.json();
    if (res.ok) {
      setTeamFormMessage("Team created!");
      setNewTeamName("");
      setNewTeamUni("");
      setNewTeamEmail("");
      setNewTeamPassphrase("");
      fetchData(token);
    } else {
      setTeamFormMessage(data.error || "Failed to create team");
    }
  }

  function handleLogout() {
    sessionStorage.removeItem("adminToken");
    sessionStorage.removeItem("adminUser");
    router.push("/admin/login");
  }

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-16 text-center text-gray-500">
        Loading admin dashboard...
      </div>
    );
  }

  const pendingSubmissions = submissions.filter(
    (s) => s.status === "pending"
  ).length;
  const pendingJoins = joinRequests.filter(
    (r) => r.status === "pending"
  ).length;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      {/* Passphrase modal */}
      {passphraseModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 max-w-md w-full shadow-xl">
            <h3 className="text-lg font-bold text-gray-900 mb-2">
              Team Created Successfully
            </h3>
            <p className="text-sm text-gray-500 mb-4">
              Share this passphrase with{" "}
              <strong>{passphraseModal.teamName}</strong> at{" "}
              <strong>{passphraseModal.contactEmail}</strong>. They will need it
              to submit CTF scores.
            </p>
            <div className="bg-gray-100 rounded-lg p-4 mb-4">
              <p className="text-xs text-gray-400 mb-1">Club Passphrase</p>
              <p className="font-mono text-lg text-gray-900 select-all break-all">
                {passphraseModal.passphrase}
              </p>
            </div>
            <p className="text-xs text-amber-600 mb-4">
              This passphrase is only shown once. Copy it now and send it to the
              club securely.
            </p>
            <button
              onClick={() => setPassphraseModal(null)}
              className="w-full bg-accent hover:bg-accent-dark text-white font-medium py-2 px-4 rounded-lg transition-colors"
            >
              Done
            </button>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
        <button
          onClick={handleLogout}
          className="text-sm text-gray-400 hover:text-gray-600"
        >
          Logout
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-gray-200 mb-6">
        {(["submissions", "join", "teams"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              tab === t
                ? "border-accent text-accent"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            {t === "submissions"
              ? `Submissions${pendingSubmissions > 0 ? ` (${pendingSubmissions})` : ""}`
              : t === "join"
                ? `Join Requests${pendingJoins > 0 ? ` (${pendingJoins})` : ""}`
                : `Teams (${teams.length})`}
          </button>
        ))}
      </div>

      {/* Submissions tab */}
      {tab === "submissions" && (
        <div className="space-y-4">
          {submissions.length === 0 ? (
            <p className="text-gray-400 text-center py-8">
              No submissions yet.
            </p>
          ) : (
            submissions.map((sub) => (
              <div
                key={sub.id}
                className="bg-white border border-gray-200 rounded-xl p-5"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-gray-900">
                        {sub.teams?.name}
                      </span>
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full ${
                          sub.status === "pending"
                            ? "bg-yellow-100 text-yellow-700"
                            : sub.status === "verified"
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                        }`}
                      >
                        {sub.status}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500">
                      {sub.teams?.university}
                    </p>
                  </div>
                  <span className="text-xs text-gray-400">
                    {new Date(sub.submitted_at).toLocaleDateString()}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3 text-sm">
                  <div>
                    <span className="text-gray-400 block">CTF</span>
                    {sub.ctf_url ? (
                      <a
                        href={sub.ctf_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-accent hover:underline"
                      >
                        {sub.ctf_name}
                      </a>
                    ) : (
                      <span className="text-gray-900">{sub.ctf_name}</span>
                    )}
                  </div>
                  <div>
                    <span className="text-gray-400 block">Placement</span>
                    <span className="text-gray-900">
                      {sub.placement}/{sub.total_teams}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-400 block">Score</span>
                    <span className="text-gray-900">
                      {sub.team_score}/{sub.first_place_score}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-400 block">Weighted</span>
                    <span className="text-accent font-semibold">
                      {sub.weighted_score}
                    </span>
                  </div>
                </div>

                <div className="mt-2 text-sm">
                  <span className="text-gray-400">Participants: </span>
                  <span className="text-gray-700">{sub.num_participants}</span>
                </div>

                {/* Evidence links */}
                {sub.evidence_urls && sub.evidence_urls.length > 0 && (
                  <div className="mt-3">
                    <span className="text-xs text-gray-400 block mb-1">
                      Evidence:
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {sub.evidence_urls.map((url, i) => (
                        <a
                          key={i}
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-accent hover:underline bg-blue-50 px-2 py-1 rounded"
                        >
                          File {i + 1}
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {sub.reviewer_notes && (
                  <p className="mt-2 text-xs text-gray-400">
                    Notes: {sub.reviewer_notes}
                  </p>
                )}

                {sub.status === "pending" && (
                  <div className="flex gap-2 mt-4">
                    <button
                      onClick={() => handleVerify(sub.id, "verified")}
                      disabled={actionLoading === sub.id}
                      className="bg-green-600 hover:bg-green-700 text-white text-sm px-4 py-1.5 rounded-lg transition-colors disabled:opacity-50"
                    >
                      {actionLoading === sub.id ? "..." : "Approve"}
                    </button>
                    <button
                      onClick={() => handleVerify(sub.id, "rejected")}
                      disabled={actionLoading === sub.id}
                      className="bg-red-600 hover:bg-red-700 text-white text-sm px-4 py-1.5 rounded-lg transition-colors disabled:opacity-50"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* Join requests tab */}
      {tab === "join" && (
        <div className="space-y-4">
          {joinRequests.length === 0 ? (
            <p className="text-gray-400 text-center py-8">
              No join requests yet.
            </p>
          ) : (
            joinRequests.map((req) => (
              <div
                key={req.id}
                className="bg-white border border-gray-200 rounded-xl p-5"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="font-medium text-gray-900">
                      {req.club_name}
                    </span>
                    <span
                      className={`ml-2 text-xs px-2 py-0.5 rounded-full ${
                        req.status === "pending"
                          ? "bg-yellow-100 text-yellow-700"
                          : req.status === "approved"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                      }`}
                    >
                      {req.status}
                    </span>
                    <p className="text-sm text-gray-500 mt-0.5">
                      {req.university}
                    </p>
                  </div>
                  <span className="text-xs text-gray-400">
                    {new Date(req.created_at).toLocaleDateString()}
                  </span>
                </div>
                <div className="mt-2 text-sm text-gray-600">
                  <p>
                    Contact: {req.contact_name} ({req.contact_email})
                  </p>
                  {req.message && (
                    <p className="mt-1 text-gray-400 italic">{req.message}</p>
                  )}
                </div>

                {req.status === "pending" && (
                  <div className="flex gap-2 mt-4">
                    <button
                      onClick={() => handleJoinAction(req.id, "approved")}
                      disabled={actionLoading === req.id}
                      className="bg-green-600 hover:bg-green-700 text-white text-sm px-4 py-1.5 rounded-lg transition-colors disabled:opacity-50"
                    >
                      {actionLoading === req.id
                        ? "..."
                        : "Approve & Create Team"}
                    </button>
                    <button
                      onClick={() => handleJoinAction(req.id, "rejected")}
                      disabled={actionLoading === req.id}
                      className="bg-red-600 hover:bg-red-700 text-white text-sm px-4 py-1.5 rounded-lg transition-colors disabled:opacity-50"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* Teams tab */}
      {tab === "teams" && (
        <div>
          {/* Add team form */}
          <div className="bg-white border border-gray-200 rounded-xl p-5 mb-6">
            <h3 className="font-medium text-gray-900 mb-3">
              Add New Team Manually
            </h3>
            <form onSubmit={handleCreateTeam} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Club name"
                  value={newTeamName}
                  onChange={(e) => setNewTeamName(e.target.value)}
                  required
                  className="border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-accent"
                />
                <input
                  type="text"
                  placeholder="University"
                  value={newTeamUni}
                  onChange={(e) => setNewTeamUni(e.target.value)}
                  required
                  className="border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="email"
                  placeholder="Contact email"
                  value={newTeamEmail}
                  onChange={(e) => setNewTeamEmail(e.target.value)}
                  required
                  className="border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-accent"
                />
                <input
                  type="text"
                  placeholder="Passphrase for club"
                  value={newTeamPassphrase}
                  onChange={(e) => setNewTeamPassphrase(e.target.value)}
                  required
                  className="border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  className="bg-accent hover:bg-accent-dark text-white text-sm px-4 py-2 rounded-lg transition-colors"
                >
                  Create Team
                </button>
                {teamFormMessage && (
                  <span className="text-sm text-gray-500">
                    {teamFormMessage}
                  </span>
                )}
              </div>
            </form>
          </div>

          {/* Team list */}
          <div className="space-y-2">
            {teams.map((team) => (
              <div
                key={team.id}
                className="bg-white border border-gray-200 rounded-lg px-5 py-3 flex items-center justify-between"
              >
                <div>
                  <span className="font-medium text-gray-900">{team.name}</span>
                  <span className="text-gray-400 mx-2">&mdash;</span>
                  <span className="text-gray-500">{team.university}</span>
                  {!team.is_active && (
                    <span className="ml-2 text-xs text-red-500">
                      (inactive)
                    </span>
                  )}
                </div>
                <span className="text-accent font-semibold">
                  {team.total_score}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
