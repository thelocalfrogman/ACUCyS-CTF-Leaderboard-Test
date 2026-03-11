/**
 * ACUCyS CTF Scoring Formula
 *
 * Weighted Score = Base Performance × Event Scale Factor
 *
 * Base Performance (0–100):
 *   60% weight: Placement Percentile = (1 - (placement - 1) / total_teams) × 100
 *   40% weight: Score Proximity = (team_score / first_place_score) × 100
 *
 * Event Scale Factor (0.5–1.5):
 *   min(max(ln(total_teams) / ln(200), 0.5), 1.5)
 */

export interface ScoreInput {
  placement: number;
  totalTeams: number;
  teamScore: number;
  firstPlaceScore: number;
}

export function calculateWeightedScore(input: ScoreInput): number {
  const { placement, totalTeams, teamScore, firstPlaceScore } = input;

  if (totalTeams <= 0 || firstPlaceScore <= 0 || placement <= 0) {
    return 0;
  }

  // Placement percentile (0-100)
  const placementPercentile =
    totalTeams === 1 ? 100 : (1 - (placement - 1) / totalTeams) * 100;

  // Score proximity (0-100)
  const scoreProximity = Math.min((teamScore / firstPlaceScore) * 100, 100);

  // Base performance: 60% placement, 40% score proximity
  const basePerformance = 0.6 * placementPercentile + 0.4 * scoreProximity;

  // Event scale factor based on number of teams
  const eventScaleFactor = Math.min(
    Math.max(Math.log(totalTeams) / Math.log(200), 0.5),
    1.5
  );

  const weightedScore = basePerformance * eventScaleFactor;

  return Math.round(weightedScore * 100) / 100;
}
