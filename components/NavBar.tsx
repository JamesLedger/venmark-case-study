"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useApp } from "@/lib/context";
import { JOB_TYPE_LABELS } from "@/lib/types";

export default function NavBar() {
  const pathname = usePathname();
  const { currentPremises, currentJob } = useApp();

  const crumbs: { label: string; href: string }[] = [];

  if (pathname !== "/" && currentPremises) {
    crumbs.push({
      label: currentPremises.name,
      href: `/project/jobs?id=${currentPremises.id}`,
    });
  }

  if (pathname === "/project/new") {
    crumbs.push({ label: "New premises", href: "/project/new" });
  }

  if (pathname.startsWith("/project/job") && currentJob) {
    if (pathname === "/project/job/new") {
      crumbs.push({
        label: "New job",
        href: `/project/job/new?projectId=${currentPremises?.id}`,
      });
    } else {
      crumbs.push({
        label: `${JOB_TYPE_LABELS[currentJob.type]} assessment`,
        href: `/project/job/overview?id=${currentJob.id}`,
      });
      if (pathname === "/project/job/report") {
        crumbs.push({
          label: "Report",
          href: `/project/job/report?id=${currentJob.id}`,
        });
      }
    }
  }

  return (
    <header className="no-print sticky top-0 z-40 bg-night text-white/90 border-b border-white/5 backdrop-blur">
      <div className="max-w-7xl mx-auto px-8 h-14 flex items-center gap-6">
        <Link href="/" className="flex items-center gap-2.5 group shrink-0">
          <span className="h-2 w-2 rounded-full bg-brand shadow-[0_0_14px_rgba(212,244,121,0.55)]" />
          <span className="text-[15px] font-semibold tracking-tight text-white group-hover:text-brand transition-colors">
            Building Safety Manager
          </span>
        </Link>

        {crumbs.length > 0 && (
          <nav className="flex items-center gap-2 text-[13px] text-white/50 min-w-0">
            {crumbs.map((crumb, i) => (
              <span
                key={crumb.href}
                className="flex items-center gap-2 min-w-0"
              >
                <span className="text-white/20">/</span>
                {i < crumbs.length - 1 ? (
                  <Link
                    href={crumb.href}
                    className="hover:text-white transition-colors truncate"
                  >
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="text-white truncate">{crumb.label}</span>
                )}
              </span>
            ))}
          </nav>
        )}
      </div>
    </header>
  );
}
