"use client";

import { useState } from "react";

interface Submission {
  id: string;
  ctf_name: string;
  ctf_url: string | null;
  placement: number;
  total_teams: number;
  weighted_score: number;
  submitted_at: string;
}

interface Team {
  id: string;
  name: string;
  university: string;
  total_score: number;
  verified_count: number;
  submissions?: Submission[];
}

export default function LeaderboardTable({ teams }: { teams: Team[] }) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  if (teams.length === 0) {
    return (
      <div className="text-center py-16 text-gray-500">
        <p className="text-lg">No teams on the leaderboard yet.</p>
        <p className="mt-2 text-sm">
          Be the first to{" "}
          <a href="/join" className="text-accent hover:underline">
            join
          </a>{" "}
          and{" "}
          <a href="/submit" className="text-accent hover:underline">
            submit scores
          </a>
          !
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-gray-200 text-left text-sm text-gray-500">
            <th className="py-3 px-4 font-medium w-16">Rank</th>
            <th className="py-3 px-4 font-medium">Club</th>
            <th className="py-3 px-4 font-medium hidden sm:table-cell">University</th>
            <th className="py-3 px-4 font-medium text-right">Score</th>
            <th className="py-3 px-4 font-medium text-right hidden sm:table-cell">CTFs</th>
          </tr>
        </thead>
        <tbody>
          {teams.map((team, index) => (
            <>
              <tr
                key={team.id}
                className={`border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors ${
                  index < 3 ? "font-medium" : ""
                }`}
                onClick={() =>
                  setExpandedId(expandedId === team.id ? null : team.id)
                }
              >
                <td className="py-4 px-4">
                  <span
                    className={`inline-flex items-center justify-center w-8 h-8 rounded-full text-sm ${
                      index === 0
                        ? "bg-yellow-100 text-yellow-700"
                        : index === 1
                        ? "bg-gray-100 text-gray-600"
                        : index === 2
                        ? "bg-orange-100 text-orange-700"
                        : "text-gray-400"
                    }`}
                  >
                    {index + 1}
                  </span>
                </td>
                <td className="py-4 px-4">
                  <div>
                    <span className="text-gray-900">{team.name}</span>
                    <span className="sm:hidden block text-xs text-gray-400 mt-0.5">
                      {team.university}
                    </span>
                  </div>
                </td>
                <td className="py-4 px-4 text-gray-500 hidden sm:table-cell">
                  {team.university}
                </td>
                <td className="py-4 px-4 text-right">
                  <span className="text-accent font-semibold">
                    {team.total_score.toFixed(1)}
                  </span>
                </td>
                <td className="py-4 px-4 text-right text-gray-500 hidden sm:table-cell">
                  {team.verified_count}
                </td>
              </tr>
              {expandedId === team.id && team.submissions && (
                <tr key={`${team.id}-expanded`}>
                  <td colSpan={5} className="bg-gray-50 px-4 py-3">
                    <div className="pl-12">
                      <p className="text-xs text-gray-400 mb-2 uppercase tracking-wide">
                        Verified CTF Results
                      </p>
                      {team.submissions.length === 0 ? (
                        <p className="text-sm text-gray-400">No verified results yet.</p>
                      ) : (
                        <div className="space-y-1">
                          {team.submissions.map((sub) => (
                            <div
                              key={sub.id}
                              className="flex items-center justify-between text-sm"
                            >
                              <span className="text-gray-700">
                                {sub.ctf_url ? (
                                  <a
                                    href={sub.ctf_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-accent hover:underline"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    {sub.ctf_name}
                                  </a>
                                ) : (
                                  sub.ctf_name
                                )}
                                <span className="text-gray-400 ml-2">
                                  {sub.placement}/{sub.total_teams}
                                </span>
                              </span>
                              <span className="text-accent font-medium">
                                +{sub.weighted_score.toFixed(1)}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              )}
            </>
          ))}
        </tbody>
      </table>
    </div>
  );
}
