import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import Navbar from "@/components/Navbar";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: "ACUCyS University CTF Leaderboard",
  description: "Australian Council of University Cyber Societies — University CTF competition leaderboard tracking scores across Australian university cyber clubs.",
  icons: {
    icon: "/favicon.png",
  },
};


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-gray-50`}
      >
        <Navbar />
        <main className="min-h-[calc(100vh-4rem)]">{children}</main>
        <footer className="border-t border-gray-200 bg-white py-6">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 text-center text-sm text-gray-400">
            <p>
              Powered by{" "}
              <a
                href="https://www.acucys.org/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent hover:underline"
              >
                ACUCyS
              </a>{" "}
              — Australian Council of University Cyber Societies.
              Developed by{" "}
              <a
                href="https://duca.au"
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent hover:underline"
              >
                DUCA
              </a>
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
