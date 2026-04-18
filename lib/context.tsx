"use client";

import { createContext, useContext, useState, useCallback, ReactNode } from "react";
import { Job, PremisesDetails, PhotoAnalysis } from "./types";

type JobContextType = {
  job: Job;
  setPremises: (premises: PremisesDetails) => void;
  addPhoto: (photo: { id: string; file_name: string; data_url: string; location_hint: string }) => void;
  setAnalysisForPhoto: (id: string, analysis: PhotoAnalysis | null, error: string | null) => void;
  setStatus: (status: Job["status"]) => void;
  updateLocationHint: (id: string, hint: string) => void;
  removePhoto: (id: string) => void;
};

const JobContext = createContext<JobContextType | null>(null);

export function JobProvider({ children }: { children: ReactNode }) {
  const [job, setJob] = useState<Job>({
    premises: null,
    photos: [],
    status: "draft",
  });

  const setPremises = useCallback((premises: PremisesDetails) => {
    setJob((prev) => ({ ...prev, premises }));
  }, []);

  const addPhoto = useCallback(
    (photo: { id: string; file_name: string; data_url: string; location_hint: string }) => {
      setJob((prev) => ({
        ...prev,
        photos: [
          ...prev.photos,
          { ...photo, analysis: null, error: null },
        ],
      }));
    },
    []
  );

  const setAnalysisForPhoto = useCallback(
    (id: string, analysis: PhotoAnalysis | null, error: string | null) => {
      setJob((prev) => ({
        ...prev,
        photos: prev.photos.map((p) =>
          p.id === id ? { ...p, analysis, error } : p
        ),
      }));
    },
    []
  );

  const setStatus = useCallback((status: Job["status"]) => {
    setJob((prev) => ({ ...prev, status }));
  }, []);

  const updateLocationHint = useCallback((id: string, hint: string) => {
    setJob((prev) => ({
      ...prev,
      photos: prev.photos.map((p) =>
        p.id === id ? { ...p, location_hint: hint } : p
      ),
    }));
  }, []);

  const removePhoto = useCallback((id: string) => {
    setJob((prev) => ({
      ...prev,
      photos: prev.photos.filter((p) => p.id !== id),
    }));
  }, []);

  return (
    <JobContext.Provider
      value={{ job, setPremises, addPhoto, setAnalysisForPhoto, setStatus, updateLocationHint, removePhoto }}
    >
      {children}
    </JobContext.Provider>
  );
}

export function useJob() {
  const ctx = useContext(JobContext);
  if (!ctx) throw new Error("useJob must be used within a JobProvider");
  return ctx;
}
