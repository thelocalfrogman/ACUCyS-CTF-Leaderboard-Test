const DISCORD_WEBHOOK_URL = process.env.DISCORD_WEBHOOK_URL;

interface DiscordNotification {
  clubName: string;
  university: string;
  ctfName: string;
  placement: number;
  totalTeams: number;
  weightedScore: number;
  newTotal: number;
}

export async function sendDiscordNotification(
  data: DiscordNotification
): Promise<void> {
  if (!DISCORD_WEBHOOK_URL) {
    console.warn("Discord webhook URL not configured, skipping notification");
    return;
  }

  const embed = {
    title: "🏆 CTF Score Verified!",
    color: 0x0d43ff,
    fields: [
      { name: "Club", value: data.clubName, inline: true },
      { name: "University", value: data.university, inline: true },
      { name: "CTF", value: data.ctfName, inline: false },
      {
        name: "Placement",
        value: `${data.placement}/${data.totalTeams}`,
        inline: true,
      },
      {
        name: "Weighted Score",
        value: `+${data.weightedScore}`,
        inline: true,
      },
      {
        name: "New Total Score",
        value: `${data.newTotal}`,
        inline: true,
      },
    ],
    footer: {
      text: "ACUCyS University CTF Leaderboard",
    },
    timestamp: new Date().toISOString(),
  };

  await fetch(DISCORD_WEBHOOK_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ embeds: [embed] }),
  });
}
