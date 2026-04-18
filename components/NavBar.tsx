"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useApp } from "@/lib/context";
import { JOB_TYPE_LABELS } from "@/lib/types";

export default function NavBar() {
  const pathname = usePathname();
  const { currentPremises, currentJob } = useApp();

  const crumbs: { label: string; href: string }[] = [
    { label: "Premises", href: "/" },
  ];

  if (pathname !== "/" && currentPremises) {
    crumbs.push({
      label: currentPremises.name,
      href: "/premises/jobs",
    });
  }

  if (pathname === "/premises/new") {
    crumbs.push({ label: "New Premises", href: "/premises/new" });
  }

  if (pathname.startsWith("/job") && currentJob) {
    if (pathname === "/job/new") {
      crumbs.push({ label: "New Job", href: "/job/new" });
    } else {
      crumbs.push({
        label: `${JOB_TYPE_LABELS[currentJob.type]} Assessment`,
        href: "/job",
      });
      if (pathname === "/job/photos") {
        crumbs.push({ label: "Photos", href: "/job/photos" });
      } else if (pathname === "/job/report") {
        crumbs.push({ label: "Report", href: "/job/report" });
      }
    }
  }

  return (
    <header className="no-print bg-slate-800 text-white">
      <div className="px-6 py-3 flex items-center justify-between">
        <Link
          href="/"
          className="text-sm font-semibold hover:text-slate-300 transition-colors"
        >
          Site Assessments
        </Link>
      </div>
      {crumbs.length > 1 && (
        <nav className="px-6 pb-2.5 flex items-center gap-1.5 text-xs text-slate-400">
          {crumbs.map((crumb, i) => (
            <span key={crumb.href} className="flex items-center gap-1.5">
              {i > 0 && <span className="text-slate-600">/</span>}
              {i < crumbs.length - 1 ? (
                <Link
                  href={crumb.href}
                  className="hover:text-slate-200 transition-colors"
                >
                  {crumb.label}
                </Link>
              ) : (
                <span className="text-slate-300">{crumb.label}</span>
              )}
            </span>
          ))}
        </nav>
      )}
    </header>
  );
}
