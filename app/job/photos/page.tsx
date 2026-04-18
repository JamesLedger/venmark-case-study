"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/lib/context";
import { PhotoAnalysis } from "@/lib/types";
import PhotoThumbnail from "@/components/PhotoThumbnail";
import PremisesSummary from "@/components/PremisesSummary";

export default function PhotosPage() {
  const router = useRouter();
  const {
    currentPremises,
    currentJob,
    addPhoto,
    setAnalysisForPhoto,
    setStatus,
    updateLocationHint,
    removePhoto,
  } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [extracting, setExtracting] = useState(false);

  useEffect(() => {
    if (!currentPremises || !currentJob) {
      router.replace("/");
    }
  }, [currentPremises, currentJob, router]);

  if (!currentPremises || !currentJob) return null;

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        addPhoto({
          id: crypto.randomUUID(),
          file_name: file.name,
          data_url: reader.result as string,
          location_hint: "",
        });
      };
      reader.readAsDataURL(file);
    });

    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleGenerate() {
    if (!currentJob || !currentPremises || currentJob.photos.length === 0) return;
    setExtracting(true);
    setStatus("extracting");

    const photosToAnalyse = currentJob.photos.filter((p) => !p.analysis);
    const BATCH_SIZE = 3;

    for (let i = 0; i < photosToAnalyse.length; i += BATCH_SIZE) {
      const batch = photosToAnalyse.slice(i, i + BATCH_SIZE);
      await Promise.all(
        batch.map(async (photo) => {
          try {
            const res = await fetch("/api/analyse-photo", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                data_url: photo.data_url,
                location_hint: photo.location_hint,
                premises: {
                  name: currentPremises.name,
                  address: currentPremises.address,
                  use: currentPremises.use,
                  responsible_person: currentPremises.responsible_person,
                },
              }),
            });

            if (!res.ok) {
              const data = await res.json();
              setAnalysisForPhoto(photo.id, null, data.error || "Request failed");
              return;
            }

            const analysis: PhotoAnalysis = await res.json();
            setAnalysisForPhoto(photo.id, analysis, null);
          } catch (err) {
            setAnalysisForPhoto(
              photo.id,
              null,
              err instanceof Error ? err.message : "Unknown error"
            );
          }
        })
      );
    }

    setStatus("ready");
    setExtracting(false);
    router.push("/job/report");
  }

  return (
    <main className="w-full max-w-7xl mx-auto px-8 py-8">
      <h1 className="text-xl font-semibold text-slate-900 mb-4">
        Upload Site Photos
      </h1>

      <PremisesSummary premises={currentPremises} />

      <div className="mt-6">
        <label className="block text-sm font-medium text-slate-700 mb-2">
          Select photos
        </label>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileChange}
          disabled={extracting}
          className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200"
        />
      </div>

      {currentJob.photos.length > 0 && (
        <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
          {currentJob.photos.map((photo) => (
            <PhotoThumbnail
              key={photo.id}
              photo={photo}
              onLocationHintChange={(hint) =>
                updateLocationHint(photo.id, hint)
              }
              onRemove={() => removePhoto(photo.id)}
            />
          ))}
        </div>
      )}

      <div className="mt-8">
        <button
          onClick={handleGenerate}
          disabled={currentJob.photos.length === 0 || extracting}
          className="bg-slate-800 text-white px-6 py-2.5 rounded-md text-sm font-medium hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          {extracting ? "Analysing photos..." : "Generate report"}
        </button>
      </div>
    </main>
  );
}
