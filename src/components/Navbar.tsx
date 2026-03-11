"use client";

import Link from "next/link";
import { useState } from "react";
import Image from "next/image";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="flex items-center gap-2">
            <Image
              src="/ACUCyS.webp"
              alt="ACUCyS"
              width={32}
              height={32}
              className="rounded-md"
            />
            <span className="font-bold text-lg text-gray-900">
              ACUCyS <span className="hidden sm:inline text-gray-500 font-normal">CTF Leaderboard</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-6">
            <Link href="/" className="text-gray-600 hover:text-accent transition-colors">
              Leaderboard
            </Link>
            <Link href="/submit" className="text-gray-600 hover:text-accent transition-colors">
              Submit Score
            </Link>
            <Link href="/join" className="text-gray-600 hover:text-accent transition-colors">
              Join
            </Link>
            <Link
              href="/admin"
              className="text-sm text-gray-400 hover:text-gray-600 transition-colors"
            >
              Admin
            </Link>
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden p-2 text-gray-600"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {menuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile nav */}
        {menuOpen && (
          <div className="md:hidden pb-4 space-y-2">
            <Link href="/" className="block py-2 text-gray-600 hover:text-accent" onClick={() => setMenuOpen(false)}>
              Leaderboard
            </Link>
            <Link href="/submit" className="block py-2 text-gray-600 hover:text-accent" onClick={() => setMenuOpen(false)}>
              Submit Score
            </Link>
            <Link href="/join" className="block py-2 text-gray-600 hover:text-accent" onClick={() => setMenuOpen(false)}>
              Join
            </Link>
            <Link href="/admin" className="block py-2 text-gray-400 hover:text-gray-600" onClick={() => setMenuOpen(false)}>
              Admin
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
}
