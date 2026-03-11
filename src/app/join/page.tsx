"use client";

import { useState } from "react";

export default function JoinPage() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const [clubName, setClubName] = useState("");
  const [university, setUniversity] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess(false);

    try {
      const res = await fetch("/api/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clubName,
          university,
          contactName,
          contactEmail,
          message,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Request failed");

      setSuccess(true);
      setClubName("");
      setUniversity("");
      setContactName("");
      setContactEmail("");
      setMessage("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Join the Leaderboard
        </h1>
        <p className="mt-2 text-gray-500">
          Register your university cyber club to start tracking CTF scores on
          the ACUCyS leaderboard.
        </p>
      </div>

      {/* About ACUCyS */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-3">
          About ACUCyS
        </h2>
        <p className="text-gray-600 text-sm leading-relaxed mb-3">
          The Australian Council of University Cyber Societies (ACUCyS) aims to
          unify and represent the interests of cyber security students and
          related student societies across Australia. Under the auspices of Cyber
          Security Education Australia (CySEA), ACUCyS serves as a central hub
          for building a stronger, more connected student cyber network.
        </p>
        <p className="text-gray-600 text-sm leading-relaxed mb-4">
          This leaderboard is made for ACUCyS member university club CTF teams,
          but we are open to hosting other teams. We always welcome more
          university cyber clubs to join ACUCyS and be part of Australia&apos;s
          growing cyber security community.
        </p>
        <div className="flex flex-wrap gap-3">
          <a
            href="https://www.acucys.org/membership"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center text-sm text-accent hover:underline"
          >
            Learn about membership &rarr;
          </a>
          <a
            href="https://www.acucys.org/become-a-member"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center text-sm text-accent hover:underline"
          >
            Become a member &rarr;
          </a>
          <a
            href="https://www.acucys.org/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center text-sm text-accent hover:underline"
          >
            Visit acucys.org &rarr;
          </a>
        </div>
      </div>

      {success && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
          <p className="text-green-800 font-medium">Request submitted!</p>
          <p className="text-green-600 text-sm mt-1">
            An ACUCyS admin will review your request and get in touch. You&apos;ll
            receive a passphrase for submitting scores once approved.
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
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Club/Society Name *
          </label>
          <input
            type="text"
            required
            value={clubName}
            onChange={(e) => setClubName(e.target.value)}
            placeholder="e.g. CyberSoc"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            University *
          </label>
          <input
            type="text"
            required
            value={university}
            onChange={(e) => setUniversity(e.target.value)}
            placeholder="e.g. University of Melbourne"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Contact Name *
          </label>
          <input
            type="text"
            required
            value={contactName}
            onChange={(e) => setContactName(e.target.value)}
            placeholder="Your name"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Contact Email *
          </label>
          <input
            type="email"
            required
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            placeholder="your@university.edu.au"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Message (Optional)
          </label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Tell us about your club, how many members you have, etc."
            rows={3}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent resize-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-accent hover:bg-accent-dark text-white font-medium py-3 px-4 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? "Submitting..." : "Request to Join"}
        </button>
      </form>
    </div>
  );
}
