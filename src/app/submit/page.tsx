"use client";

import { useState, useEffect } from "react";
import ScorePreview from "@/components/ScorePreview";

interface Team {
  id: string;
  name: string;
  university: string;
}

export default function SubmitPage() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const [teamId, setTeamId] = useState("");
  const [passphrase, setPassphrase] = useState("");
  const [ctfName, setCtfName] = useState("");
  const [ctfUrl, setCtfUrl] = useState("");
  const [placement, setPlacement] = useState<number>(0);
  const [totalTeams, setTotalTeams] = useState<number>(0);
  const [teamScore, setTeamScore] = useState<number>(0);
  const [firstPlaceScore, setFirstPlaceScore] = useState<number>(0);
  const [numParticipants, setNumParticipants] = useState<number>(0);
  const [files, setFiles] = useState<FileList | null>(null);

  useEffect(() => {
    fetch("/api/leaderboard")
      .then((res) => res.json())
      .then((data) => setTeams(data.teams || []))
      .catch(() => {});
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess(false);

    try {
      const formData = new FormData();
      formData.append("teamId", teamId);
      formData.append("passphrase", passphrase);
      formData.append("ctfName", ctfName);
      formData.append("ctfUrl", ctfUrl);
      formData.append("placement", String(placement));
      formData.append("totalTeams", String(totalTeams));
      formData.append("teamScore", String(teamScore));
      formData.append("firstPlaceScore", String(firstPlaceScore));
      formData.append("numParticipants", String(numParticipants));

      if (files) {
        for (let i = 0; i < Math.min(files.length, 5); i++) {
          formData.append("evidence", files[i]);
        }
      }

      const res = await fetch("/api/submit", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Submission failed");
      }

      setSuccess(true);
      // Reset form
      setTeamId("");
      setPassphrase("");
      setCtfName("");
      setCtfUrl("");
      setPlacement(0);
      setTotalTeams(0);
      setTeamScore(0);
      setFirstPlaceScore(0);
      setNumParticipants(0);
      setFiles(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Submit CTF Score</h1>
        <p className="mt-2 text-gray-500">
          Submit your club&apos;s CTF results for review. Verified scores will
          appear on the leaderboard.
        </p>
      </div>

      {/* Evidence requirements */}
      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
        <h3 className="text-sm font-medium text-amber-900 mb-2">
          Evidence Requirements
        </h3>
        <ul className="text-sm text-amber-800 space-y-1 list-disc list-inside">
          <li>Screenshot of CTF scoreboard showing your team&apos;s placement</li>
          <li>Screenshot showing total number of teams/participants</li>
          <li>Screenshot of 1st place score for comparison</li>
          <li>Link to CTFtime event page (if available)</li>
          <li>Any additional proof of participation</li>
        </ul>
        <p className="text-xs text-amber-600 mt-2">
          Upload up to 5 files (PNG, JPG, or PDF). All submissions are reviewed
          by an admin before being verified.
        </p>
      </div>

      {success && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
          <p className="text-green-800 font-medium">
            Score submitted successfully!
          </p>
          <p className="text-green-600 text-sm mt-1">
            Your submission is pending admin review. It will appear on the
            leaderboard once verified.
          </p>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <p className="text-red-800">{error}</p>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-5"
      >
        {/* Team selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Your Club/Team *
          </label>
          <select
            required
            value={teamId}
            onChange={(e) => setTeamId(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent"
          >
            <option value="">Select your club...</option>
            {teams.map((team) => (
              <option key={team.id} value={team.id}>
                {team.name} — {team.university}
              </option>
            ))}
          </select>
          <p className="text-xs text-gray-400 mt-1">
            Don&apos;t see your team?{" "}
            <a href="/join" className="text-accent hover:underline">
              Request to join the leaderboard
            </a>
          </p>
        </div>

        {/* Passphrase */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Club Passphrase *
          </label>
          <input
            type="password"
            required
            value={passphrase}
            onChange={(e) => setPassphrase(e.target.value)}
            placeholder="Enter your club's verification passphrase"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent"
          />
          <p className="text-xs text-gray-400 mt-1">
            This passphrase was provided to your club by ACUCyS to verify
            submissions.
          </p>
        </div>

        <hr className="border-gray-100" />

        {/* CTF details */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            CTF Name *
          </label>
          <input
            type="text"
            required
            value={ctfName}
            onChange={(e) => setCtfName(e.target.value)}
            placeholder="e.g. PicoCTF 2025"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            CTF URL
          </label>
          <input
            type="url"
            value={ctfUrl}
            onChange={(e) => setCtfUrl(e.target.value)}
            placeholder="e.g. https://ctftime.org/event/..."
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Your Placement *
            </label>
            <input
              type="number"
              required
              min={1}
              value={placement || ""}
              onChange={(e) => setPlacement(Number(e.target.value))}
              placeholder="e.g. 5"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Total Teams *
            </label>
            <input
              type="number"
              required
              min={1}
              value={totalTeams || ""}
              onChange={(e) => setTotalTeams(Number(e.target.value))}
              placeholder="e.g. 200"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Your Score/Points *
            </label>
            <input
              type="number"
              required
              min={0}
              value={teamScore || ""}
              onChange={(e) => setTeamScore(Number(e.target.value))}
              placeholder="e.g. 4500"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              1st Place Score *
            </label>
            <input
              type="number"
              required
              min={1}
              value={firstPlaceScore || ""}
              onChange={(e) => setFirstPlaceScore(Number(e.target.value))}
              placeholder="e.g. 5000"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Team Members Who Participated *
          </label>
          <input
            type="number"
            required
            min={1}
            value={numParticipants || ""}
            onChange={(e) => setNumParticipants(Number(e.target.value))}
            placeholder="e.g. 4"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent"
          />
        </div>

        {/* Score preview */}
        <ScorePreview
          placement={placement}
          totalTeams={totalTeams}
          teamScore={teamScore}
          firstPlaceScore={firstPlaceScore}
        />

        <hr className="border-gray-100" />

        {/* Evidence upload */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Evidence (Screenshots/PDFs) *
          </label>
          <input
            type="file"
            required
            multiple
            accept="image/png,image/jpeg,application/pdf"
            onChange={(e) => setFiles(e.target.files)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-900 file:mr-4 file:py-1 file:px-3 file:rounded file:border-0 file:text-sm file:bg-accent file:text-white hover:file:bg-accent-dark"
          />
          <p className="text-xs text-gray-400 mt-1">
            Max 5 files. Accepted: PNG, JPG, PDF.
          </p>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-accent hover:bg-accent-dark text-white font-medium py-3 px-4 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? "Submitting..." : "Submit Score for Review"}
        </button>
      </form>

      {/* Scoring explanation */}
      <div id="scoring" className="mt-8 bg-white rounded-xl border border-gray-200 shadow-sm p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-3">
          How does the CTF score weighing work?
        </h2>
        <p className="text-sm text-gray-600 mb-4">
          Each submission receives a <strong>Weighted Score</strong> calculated
          from your placement, score proximity to 1st place, and the size of
          the event. This ensures fair comparison across CTFs of different
          scales.
        </p>

        <div className="space-y-4 text-sm">
          <div>
            <h3 className="font-medium text-gray-800 mb-1">
              Base Performance (0&ndash;100)
            </h3>
            <ul className="list-disc list-inside text-gray-600 space-y-1">
              <li>
                <strong>60% weight &mdash; Placement Percentile:</strong>{" "}
                <span className="font-mono text-xs bg-gray-100 px-1.5 py-0.5 rounded">
                  (1 - (placement - 1) / total_teams) &times; 100
                </span>
              </li>
              <li>
                <strong>40% weight &mdash; Score Proximity:</strong>{" "}
                <span className="font-mono text-xs bg-gray-100 px-1.5 py-0.5 rounded">
                  (your_score / 1st_place_score) &times; 100
                </span>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-medium text-gray-800 mb-1">
              Event Scale Factor (0.5&ndash;1.5)
            </h3>
            <p className="text-gray-600">
              Larger events are weighted higher:{" "}
              <span className="font-mono text-xs bg-gray-100 px-1.5 py-0.5 rounded">
                min(max(ln(total_teams) / ln(200), 0.5), 1.5)
              </span>
            </p>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <p className="text-gray-700">
              <strong>Final Weighted Score</strong> = Base Performance &times;
              Event Scale Factor
            </p>
            <p className="text-xs text-gray-500 mt-1">
              A team&apos;s total leaderboard score is the sum of all their
              verified submission scores.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
