"use client";

import { createContext, useContext, useState, useCallback, useMemo, useEffect, ReactNode } from "react";
import { get, set } from "idb-keyval";
import { Premises, PremisesDetails, Job, JobType, JobDetails, WorkflowStatus, Finding, Measure, MeasurePhoto, PhotoAnalysis, ActionTaken, EMPTY_JOB_DETAILS, EMPTY_PREMISES_DETAILS } from "./types";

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
  updatePremisesDetails: (fields: Partial<PremisesDetails>) => void;
  setPremisesHeaderImage: (image: MeasurePhoto | null) => void;

  // Job actions
  createJob: (input: JobInput) => string;
  selectJob: (id: string) => void;
  selectJobById: (jobId: string) => void;
  deleteJob: (id: string) => void;
  setWorkflowStatus: (jobId: string, status: WorkflowStatus) => void;
  updateJobDetails: (fields: Partial<JobDetails>) => void;
  updateJobSummary: (summary: string) => void;

  // Measure actions
  addMeasure: (description: string, photo_ids: string[], photos?: MeasurePhoto[], ref?: string) => void;
  updateMeasure: (id: string, fields: Partial<Pick<Measure, "description" | "photo_ids" | "photos">>) => void;
  addMeasurePhoto: (measureId: string, photo: MeasurePhoto) => void;
  removeMeasurePhoto: (measureId: string, photoId: string) => void;
  deleteMeasure: (id: string) => void;

  // Finding actions (manual hazards on current job)
  addFinding: (finding: Finding) => void;
  deleteFinding: (id: string) => void;

  // Follow-up action tracking (current job)
  addActionTaken: (fields?: Partial<Omit<ActionTaken, "id">>) => void;
  updateActionTaken: (id: string, fields: Partial<Omit<ActionTaken, "id">>) => void;
  deleteActionTaken: (id: string) => void;

  // Photo/analysis actions (operate on current job)
  addPhoto: (photo: { id: string; file_name: string; data_url: string; location_hint: string }) => void;
  setAnalysisForPhoto: (id: string, analysis: PhotoAnalysis | null, error: string | null) => void;
  setStatus: (status: Job["status"]) => void;
  updateLocationHint: (id: string, hint: string) => void;
  removePhoto: (id: string) => void;
};

const AppContext = createContext<AppContextType | null>(null);

const IDB_PREMISES = "venmark_premises";
const IDB_PREMISES_ID = "venmark_current_premises_id";
const IDB_JOB_ID = "venmark_current_job_id";

export function AppProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [premisesList, setPremisesList] = useState<Premises[]>([]);
  const [currentPremisesId, setCurrentPremisesId] = useState<string | null>(null);
  const [currentJobId, setCurrentJobId] = useState<string | null>(null);

  // Load from IndexedDB on mount
  useEffect(() => {
    Promise.all([
      get<Premises[]>(IDB_PREMISES),
      get<string | null>(IDB_PREMISES_ID),
      get<string | null>(IDB_JOB_ID),
    ]).then(([premises, premisesId, jobId]) => {
      if (premises) {
        // Normalize: older stored premises/jobs may lack newer fields.
        setPremisesList(
          premises.map((p) => ({
            ...p,
            details: { ...EMPTY_PREMISES_DETAILS, ...(p.details ?? {}) },
            header_image: p.header_image ?? null,
            jobs: p.jobs.map((j) => ({
              ...j,
              actions_taken: j.actions_taken ?? [],
              summary: j.summary ?? "",
            })),
          }))
        );
      }
      if (premisesId !== undefined) setCurrentPremisesId(premisesId ?? null);
      if (jobId !== undefined) setCurrentJobId(jobId ?? null);
      setReady(true);
    });
  }, []);

  // Persist to IndexedDB whenever state changes (skip until initial load is done)
  useEffect(() => {
    if (!ready) return;
    set(IDB_PREMISES, premisesList);
    set(IDB_PREMISES_ID, currentPremisesId);
    set(IDB_JOB_ID, currentJobId);
  }, [ready, premisesList, currentPremisesId, currentJobId]);

  const currentPremises = useMemo(
    () => premisesList.find((p) => p.id === currentPremisesId) ?? null,
    [premisesList, currentPremisesId]
  );

  const currentJob = useMemo(
    () => currentPremises?.jobs.find((j) => j.id === currentJobId) ?? null,
    [currentPremises, currentJobId]
  );

  // --- Premises actions ---

  const createPremises = useCallback((input: PremisesInput) => {
    const id = crypto.randomUUID();
    setPremisesList((prev) => [
      ...prev,
      {
        id,
        ...input,
        details: { ...EMPTY_PREMISES_DETAILS },
        header_image: null,
        jobs: [],
      },
    ]);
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

  const updatePremisesDetails = useCallback(
    (fields: Partial<PremisesDetails>) => {
      setPremisesList((prev) =>
        prev.map((p) =>
          p.id === currentPremisesId
            ? { ...p, details: { ...p.details, ...fields } }
            : p
        )
      );
    },
    [currentPremisesId]
  );

  const setPremisesHeaderImage = useCallback(
    (image: MeasurePhoto | null) => {
      setPremisesList((prev) =>
        prev.map((p) =>
          p.id === currentPremisesId ? { ...p, header_image: image } : p
        )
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
        details: { ...EMPTY_JOB_DETAILS },
        photos: [],
        findings: [],
        measures: [],
        actions_taken: [],
        summary: "",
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

  const selectJobById = useCallback((jobId: string) => {
    for (const p of premisesList) {
      if (p.jobs.some((j) => j.id === jobId)) {
        setCurrentPremisesId(p.id);
        setCurrentJobId(jobId);
        return;
      }
    }
  }, [premisesList]);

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

  const updateJobDetails = useCallback(
    (fields: Partial<JobDetails>) => {
      updateCurrentJob((j) => ({ ...j, details: { ...j.details, ...fields } }));
    },
    [updateCurrentJob]
  );

  const updateJobSummary = useCallback(
    (summary: string) => {
      updateCurrentJob((j) => ({ ...j, summary }));
    },
    [updateCurrentJob]
  );

  // --- Measure actions ---

  const addMeasure = useCallback(
    (description: string, photo_ids: string[], photos: MeasurePhoto[] = [], ref?: string) => {
      const id = crypto.randomUUID();
      updateCurrentJob((j) => {
        const measureRef = ref ?? `M-${j.measures.length + 1}.0`;
        return {
          ...j,
          measures: [...j.measures, { id, ref: measureRef, description, photo_ids, photos }],
        };
      });
    },
    [updateCurrentJob]
  );

  const updateMeasure = useCallback(
    (id: string, fields: Partial<Pick<Measure, "description" | "photo_ids" | "photos">>) => {
      updateCurrentJob((j) => ({
        ...j,
        measures: j.measures.map((m) => (m.id === id ? { ...m, ...fields } : m)),
      }));
    },
    [updateCurrentJob]
  );

  const addMeasurePhoto = useCallback(
    (measureId: string, photo: MeasurePhoto) => {
      updateCurrentJob((j) => ({
        ...j,
        measures: j.measures.map((m) =>
          m.id === measureId ? { ...m, photos: [...(m.photos ?? []), photo] } : m
        ),
      }));
    },
    [updateCurrentJob]
  );

  const removeMeasurePhoto = useCallback(
    (measureId: string, photoId: string) => {
      updateCurrentJob((j) => ({
        ...j,
        measures: j.measures.map((m) =>
          m.id === measureId ? { ...m, photos: (m.photos ?? []).filter((p) => p.id !== photoId) } : m
        ),
      }));
    },
    [updateCurrentJob]
  );

  const deleteMeasure = useCallback(
    (id: string) => {
      updateCurrentJob((j) => ({
        ...j,
        measures: j.measures.filter((m) => m.id !== id),
      }));
    },
    [updateCurrentJob]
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

  // --- Follow-up action actions ---

  const addActionTaken = useCallback(
    (fields?: Partial<Omit<ActionTaken, "id">>) => {
      updateCurrentJob((j) => ({
        ...j,
        actions_taken: [
          ...(j.actions_taken ?? []),
          {
            id: crypto.randomUUID(),
            date: "",
            finding_ref: "",
            action: "",
            by_whom: "",
            further_actions: "",
            date_due: "",
            ...fields,
          },
        ],
      }));
    },
    [updateCurrentJob],
  );

  const updateActionTaken = useCallback(
    (id: string, fields: Partial<Omit<ActionTaken, "id">>) => {
      updateCurrentJob((j) => ({
        ...j,
        actions_taken: (j.actions_taken ?? []).map((a) =>
          a.id === id ? { ...a, ...fields } : a,
        ),
      }));
    },
    [updateCurrentJob],
  );

  const deleteActionTaken = useCallback(
    (id: string) => {
      updateCurrentJob((j) => ({
        ...j,
        actions_taken: (j.actions_taken ?? []).filter((a) => a.id !== id),
      }));
    },
    [updateCurrentJob],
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
        updatePremisesDetails,
        setPremisesHeaderImage,
        createJob,
        selectJob,
        selectJobById,
        deleteJob,
        setWorkflowStatus,
        updateJobDetails,
        updateJobSummary,
        addMeasure,
        updateMeasure,
        addMeasurePhoto,
        removeMeasurePhoto,
        deleteMeasure,
        addFinding,
        deleteFinding,
        addActionTaken,
        updateActionTaken,
        deleteActionTaken,
        addPhoto,
        setAnalysisForPhoto,
        setStatus,
        updateLocationHint,
        removePhoto,
      }}
    >
      {ready ? children : null}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within an AppProvider");
  return ctx;
}
