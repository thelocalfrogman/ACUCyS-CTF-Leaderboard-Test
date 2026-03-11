"use client";

import { calculateWeightedScore } from "@/lib/scoring";

interface ScorePreviewProps {
  placement: number;
  totalTeams: number;
  teamScore: number;
  firstPlaceScore: number;
}

export default function ScorePreview({
  placement,
  totalTeams,
  teamScore,
  firstPlaceScore,
}: ScorePreviewProps) {
  if (!placement || !totalTeams || !teamScore || !firstPlaceScore) {
    return null;
  }

  const score = calculateWeightedScore({
    placement,
    totalTeams,
    teamScore,
    firstPlaceScore,
  });

  const placementPercentile =
    totalTeams === 1
      ? 100
      : ((1 - (placement - 1) / totalTeams) * 100).toFixed(1);

  const scoreProximity = Math.min(
    (teamScore / firstPlaceScore) * 100,
    100
  ).toFixed(1);

  const eventScale = Math.min(
    Math.max(Math.log(totalTeams) / Math.log(200), 0.5),
    1.5
  ).toFixed(2);

  return (
    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-4">
      <h3 className="text-sm font-medium text-blue-900 mb-2">Score Preview</h3>
      <div className="grid grid-cols-2 gap-2 text-sm">
        <div className="text-gray-600">Placement Percentile:</div>
        <div className="font-medium">{placementPercentile}%</div>
        <div className="text-gray-600">Score Proximity:</div>
        <div className="font-medium">{scoreProximity}%</div>
        <div className="text-gray-600">Event Scale Factor:</div>
        <div className="font-medium">{eventScale}x</div>
        <div className="text-gray-600 font-medium">Weighted Score:</div>
        <div className="font-bold text-accent text-lg">{score}</div>
      </div>
    </div>
  );
}
