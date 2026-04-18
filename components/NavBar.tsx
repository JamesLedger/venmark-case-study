"use client";

import Link from "next/link";

export default function NavBar() {
  return (
    <header className="no-print bg-slate-800 text-white px-6 py-3">
      <Link href="/" className="text-sm font-semibold hover:text-slate-300 transition-colors">
        Site Assessments
      </Link>
    </header>
  );
}
