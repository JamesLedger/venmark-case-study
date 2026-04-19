"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useApp } from "@/lib/context";
import FireReport from "@/components/reports/FireReport";
import AsbestosReport from "@/components/reports/AsbestosReport";

export default function ReportPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { currentPremises, currentJob, selectJobById } = useApp();

  const paramId = searchParams.get("id");

  useEffect(() => {
    if (paramId) {
      selectJobById(paramId);
    } else if (!currentPremises || !currentJob) {
      router.replace("/");
    }
  }, [paramId, selectJobById, currentPremises, currentJob, router]);

  if (!currentPremises || !currentJob) return null;

  if (currentJob.type === "asbestos") {
    return <AsbestosReport premises={currentPremises} job={currentJob} />;
  }

  return <FireReport premises={currentPremises} job={currentJob} />;
}
