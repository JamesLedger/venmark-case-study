"use client";

import { useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useApp } from "@/lib/context";
import PhotoThumbnail from "@/components/PhotoThumbnail";
import PremisesSummary from "@/components/PremisesSummary";

export default function PhotosPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    currentPremises,
    currentJob,
    selectJobById,
    addPhoto,
    updateLocationHint,
    removePhoto,
  } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const paramId = searchParams.get("id");

  useEffect(() => {
    if (paramId) {
      selectJobById(paramId);
    } else if (!currentPremises || !currentJob) {
      router.replace("/");
    }
  }, [paramId, selectJobById, currentPremises, currentJob, router]);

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
    </main>
  );
}
