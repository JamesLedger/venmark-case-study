"use client";

import { createContext, useContext, useState, useCallback, useMemo, useEffect, ReactNode } from "react";
import { Premises, Job, JobType, WorkflowStatus, Finding, PhotoAnalysis } from "./types";

type PremisesInput = {
  name: string;
  address: string;
  use: string;
  responsible_person: string;
};

type JobInput = {
  type: JobType;
  assessment_date: string;
  assessor_name: string;
};

type AppContextType = {
  // State
  premisesList: Premises[];
  currentPremises: Premises | null;
  currentJob: Job | null;

  // Premises actions
  createPremises: (details: PremisesInput) => string;
  selectPremises: (id: string) => void;
  deletePremises: (id: string) => void;
  updatePremises: (fields: Partial<PremisesInput>) => void;

  // Job actions
  createJob: (input: JobInput) => string;
  selectJob: (id: string) => void;
  deleteJob: (id: string) => void;
  setWorkflowStatus: (jobId: string, status: WorkflowStatus) => void;

  // Finding actions (manual hazards on current job)
  addFinding: (finding: Finding) => void;
  deleteFinding: (id: string) => void;

  // Photo/analysis actions (operate on current job)
  addPhoto: (photo: { id: string; file_name: string; data_url: string; location_hint: string }) => void;
  setAnalysisForPhoto: (id: string, analysis: PhotoAnalysis | null, error: string | null) => void;
  setStatus: (status: Job["status"]) => void;
  updateLocationHint: (id: string, hint: string) => void;
  removePhoto: (id: string) => void;
};

const AppContext = createContext<AppContextType | null>(null);

const LS_PREMISES = "venmark_premises";
const LS_PREMISES_ID = "venmark_current_premises_id";
const LS_JOB_ID = "venmark_current_job_id";

function load<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw !== null ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [premisesList, setPremisesList] = useState<Premises[]>(() => load(LS_PREMISES, []));
  const [currentPremisesId, setCurrentPremisesId] = useState<string | null>(() => load(LS_PREMISES_ID, null));
  const [currentJobId, setCurrentJobId] = useState<string | null>(() => load(LS_JOB_ID, null));

  useEffect(() => {
    localStorage.setItem(LS_PREMISES, JSON.stringify(premisesList));
    localStorage.setItem(LS_PREMISES_ID, JSON.stringify(currentPremisesId));
    localStorage.setItem(LS_JOB_ID, JSON.stringify(currentJobId));
  }, [premisesList, currentPremisesId, currentJobId]);

  const currentPremises = useMemo(
    () => premisesList.find((p) => p.id === currentPremisesId) ?? null,
    [premisesList, currentPremisesId]
  );

  const currentJob = useMemo(
    () => currentPremises?.jobs.find((j) => j.id === currentJobId) ?? null,
    [currentPremises, currentJobId]
  );

  // --- Premises actions ---

  const createPremises = useCallback((details: PremisesInput) => {
    const id = crypto.randomUUID();
    setPremisesList((prev) => [...prev, { id, ...details, jobs: [] }]);
    setCurrentPremisesId(id);
    setCurrentJobId(null);
    return id;
  }, []);

  const selectPremises = useCallback((id: string) => {
    setCurrentPremisesId(id);
    setCurrentJobId(null);
  }, []);

  const deletePremises = useCallback((id: string) => {
    setPremisesList((prev) => prev.filter((p) => p.id !== id));
    setCurrentPremisesId((prev) => (prev === id ? null : prev));
    setCurrentJobId((prev) => {
      // Clear job if it belonged to deleted premises
      const premises = premisesList.find((p) => p.id === id);
      if (premises?.jobs.some((j) => j.id === prev)) return null;
      return prev;
    });
  }, [premisesList]);

  const updatePremises = useCallback(
    (fields: Partial<PremisesInput>) => {
      setPremisesList((prev) =>
        prev.map((p) => (p.id === currentPremisesId ? { ...p, ...fields } : p))
      );
    },
    [currentPremisesId]
  );

  // --- Job actions ---

  const createJob = useCallback(
    (input: JobInput) => {
      const id = crypto.randomUUID();
      const newJob: Job = {
        id,
        ...input,
        photos: [],
        findings: [],
        status: "draft",
        workflow_status: "upcoming",
      };
      setPremisesList((prev) =>
        prev.map((p) =>
          p.id === currentPremisesId
            ? { ...p, jobs: [...p.jobs, newJob] }
            : p
        )
      );
      setCurrentJobId(id);
      return id;
    },
    [currentPremisesId]
  );

  const selectJob = useCallback((id: string) => {
    setCurrentJobId(id);
  }, []);

  const deleteJob = useCallback(
    (id: string) => {
      setPremisesList((prev) =>
        prev.map((p) =>
          p.id === currentPremisesId
            ? { ...p, jobs: p.jobs.filter((j) => j.id !== id) }
            : p
        )
      );
      setCurrentJobId((prev) => (prev === id ? null : prev));
    },
    [currentPremisesId]
  );

  const setWorkflowStatus = useCallback(
    (jobId: string, workflowStatus: WorkflowStatus) => {
      setPremisesList((prev) =>
        prev.map((p) =>
          p.id === currentPremisesId
            ? {
                ...p,
                jobs: p.jobs.map((j) =>
                  j.id === jobId ? { ...j, workflow_status: workflowStatus } : j
                ),
              }
            : p
        )
      );
    },
    [currentPremisesId]
  );

  // --- Helper to update current job within current premises ---

  const updateCurrentJob = useCallback(
    (updater: (job: Job) => Job) => {
      setPremisesList((prev) =>
        prev.map((p) =>
          p.id === currentPremisesId
            ? {
                ...p,
                jobs: p.jobs.map((j) =>
                  j.id === currentJobId ? updater(j) : j
                ),
              }
            : p
        )
      );
    },
    [currentPremisesId, currentJobId]
  );

  // --- Finding actions ---

  const addFinding = useCallback(
    (finding: Finding) => {
      updateCurrentJob((j) => ({
        ...j,
        findings: [...j.findings, finding],
      }));
    },
    [updateCurrentJob]
  );

  const deleteFinding = useCallback(
    (id: string) => {
      updateCurrentJob((j) => ({
        ...j,
        findings: j.findings.filter((f) => f.id !== id),
      }));
    },
    [updateCurrentJob]
  );

  // --- Photo/analysis actions ---

  const addPhoto = useCallback(
    (photo: { id: string; file_name: string; data_url: string; location_hint: string }) => {
      updateCurrentJob((j) => ({
        ...j,
        photos: [...j.photos, { ...photo, analysis: null, error: null }],
      }));
    },
    [updateCurrentJob]
  );

  const setAnalysisForPhoto = useCallback(
    (id: string, analysis: PhotoAnalysis | null, error: string | null) => {
      updateCurrentJob((j) => ({
        ...j,
        photos: j.photos.map((p) => (p.id === id ? { ...p, analysis, error } : p)),
      }));
    },
    [updateCurrentJob]
  );

  const setStatus = useCallback(
    (status: Job["status"]) => {
      updateCurrentJob((j) => ({ ...j, status }));
    },
    [updateCurrentJob]
  );

  const updateLocationHint = useCallback(
    (id: string, hint: string) => {
      updateCurrentJob((j) => ({
        ...j,
        photos: j.photos.map((p) => (p.id === id ? { ...p, location_hint: hint } : p)),
      }));
    },
    [updateCurrentJob]
  );

  const removePhoto = useCallback(
    (id: string) => {
      updateCurrentJob((j) => ({
        ...j,
        photos: j.photos.filter((p) => p.id !== id),
      }));
    },
    [updateCurrentJob]
  );

  return (
    <AppContext.Provider
      value={{
        premisesList,
        currentPremises,
        currentJob,
        createPremises,
        selectPremises,
        deletePremises,
        updatePremises,
        createJob,
        selectJob,
        deleteJob,
        setWorkflowStatus,
        addFinding,
        deleteFinding,
        addPhoto,
        setAnalysisForPhoto,
        setStatus,
        updateLocationHint,
        removePhoto,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within an AppProvider");
  return ctx;
}
