import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: 'Trivideo',
  description: 'Analyze any YouTube video, generate flashcards, and quiz yourself.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body
        className="antialiased bg-gray-950 text-gray-100 min-h-screen font-sans"
      >
        <header className="border-b border-gray-800 px-6 py-4">
          <a href="/" className="flex items-center gap-2 w-fit hover:opacity-80 transition-opacity">
            <div className="w-8 h-8 rounded-lg bg-violet-600 flex items-center justify-center text-white font-bold text-sm">
              TV
            </div>
            <span className="font-semibold text-lg tracking-tight">Trivideo</span>
          </a>
        </header>
        <main>{children}</main>
      </body>
    </html>
  )
}
