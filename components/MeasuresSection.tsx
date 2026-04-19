"use client";

import { useRef, useState } from "react";
import { Measure, MeasurePhoto, Photo, Premises } from "@/lib/types";
import { compressImage } from "@/lib/resize-image";
import ImageLightbox from "@/components/ImageLightbox";

function MeasureRow({
  measure,
  photoMap,
  onUpdate,
  onAddPhoto,
  onRemovePhoto,
  onDelete,
  onViewImage,
}: {
  measure: Measure;
  photoMap: Map<string, Photo>;
  onUpdate: (
    id: string,
    fields: Partial<Pick<Measure, "description" | "photo_ids" | "photos">>,
  ) => void;
  onAddPhoto: (measureId: string, photo: MeasurePhoto) => void;
  onRemovePhoto: (measureId: string, photoId: string) => void;
  onDelete: (id: string) => void;
  onViewImage: (src: string, alt: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(measure.description);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function save() {
    onUpdate(measure.id, { description: draft.trim() });
    setEditing(false);
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        onAddPhoto(measure.id, {
          id: crypto.randomUUID(),
          file_name: file.name,
          data_url: reader.result as string,
        });
      };
      reader.readAsDataURL(file);
    });
    e.target.value = "";
  }

  const directPhotos = measure.photos ?? [];
  const linkedPhotos = measure.photo_ids
    .map((id) => photoMap.get(id))
    .filter(Boolean) as Photo[];
  const hasAnyPhoto = directPhotos.length > 0 || linkedPhotos.length > 0;

  return (
    <tr className="border-b border-slate-100 last:border-0 align-top">
      <td className="px-4 py-3 text-slate-500 text-sm whitespace-nowrap">
        {measure.ref}
      </td>
      <td className="px-4 py-3">
        {editing ? (
          <div className="flex flex-col gap-2">
            <textarea
              rows={4}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              className="w-full border border-slate-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-slate-400"
            />
            <div className="flex gap-2">
              <button
                onClick={save}
                className="text-xs bg-slate-800 text-white px-3 py-1 rounded hover:bg-slate-700 transition-colors"
              >
                Save
              </button>
              <button
                onClick={() => {
                  setEditing(false);
                  setDraft(measure.description);
                }}
                className="text-xs border border-slate-300 text-slate-600 px-3 py-1 rounded hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <p
            onClick={() => setEditing(true)}
            className="text-sm text-slate-800 whitespace-pre-wrap cursor-text hover:bg-slate-50 rounded px-1 -mx-1 transition-colors"
            title="Click to edit"
          >
            {measure.description}
          </p>
        )}
      </td>
      <td className="px-4 py-3">
        <div className="flex flex-wrap gap-1 mb-2">
          {directPhotos.map((p) => (
            <div key={p.id} className="relative group">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={p.data_url}
                alt={p.file_name}
                title={p.file_name}
                onClick={() => onViewImage(p.data_url, p.file_name)}
                className="w-14 h-10 object-cover rounded border border-slate-200 cursor-pointer hover:opacity-80 transition-opacity"
              />
              <button
                onClick={() => onRemovePhoto(measure.id, p.id)}
                className="absolute -top-1 -right-1 hidden group-hover:flex items-center justify-center w-4 h-4 bg-red-600 text-white rounded-full text-xs leading-none"
                title="Remove image"
              >
                ×
              </button>
            </div>
          ))}
          {linkedPhotos.map((p) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={p.id}
              src={p.data_url}
              alt={p.file_name}
              title={`${p.file_name} (linked)`}
              onClick={() => onViewImage(p.data_url, p.file_name)}
              className="w-14 h-10 object-cover rounded border border-slate-200 opacity-75 cursor-pointer hover:opacity-60 transition-opacity"
            />
          ))}
          {!hasAnyPhoto && (
            <span className="text-xs text-slate-400 italic">None</span>
          )}
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={handleFileChange}
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          className="text-xs border border-slate-300 text-slate-600 px-2 py-1 rounded hover:bg-slate-50 transition-colors"
        >
          + Upload image
        </button>
      </td>
      <td className="px-4 py-3 text-right">
        <button
          onClick={() => onDelete(measure.id)}
          className="text-slate-400 hover:text-red-600 text-xs transition-colors"
          title="Delete measure"
        >
          x
        </button>
      </td>
    </tr>
  );
}

export default function MeasuresSection({
  measures,
  photos,
  premises,
  onAdd,
  onUpdate,
  onAddPhoto,
  onRemovePhoto,
  onDelete,
}: {
  measures: Measure[];
  photos: Photo[];
  premises: Premises;
  onAdd: (
    description: string,
    photo_ids: string[],
    photos?: MeasurePhoto[],
    ref?: string,
  ) => void;
  onUpdate: (
    id: string,
    fields: Partial<Pick<Measure, "description" | "photo_ids" | "photos">>,
  ) => void;
  onAddPhoto: (measureId: string, photo: MeasurePhoto) => void;
  onRemovePhoto: (measureId: string, photoId: string) => void;
  onDelete: (id: string) => void;
}) {
  const [showForm, setShowForm] = useState(false);
  const [description, setDescription] = useState("");
  const [selectedPhotoIds, setSelectedPhotoIds] = useState<string[]>([]);
  const [pendingExtractions, setPendingExtractions] = useState<{ id: string; fileName: string; dataUrl: string; status: "loading" | "empty" | "error"; message?: string }[]>([]);
  const [lightbox, setLightbox] = useState<{ src: string; alt: string } | null>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    onAdd(description.trim(), selectedPhotoIds);
    setDescription("");
    setSelectedPhotoIds([]);
    setShowForm(false);
  }

  function togglePhoto(id: string) {
    setSelectedPhotoIds((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id],
    );
  }

  function handleImageExtract(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";

    const pendingId = crypto.randomUUID();

    const reader = new FileReader();
    reader.onload = () => {
      const rawDataUrl = reader.result as string;
      setPendingExtractions((prev) => [...prev, { id: pendingId, fileName: file.name, dataUrl: rawDataUrl, status: "loading" }]);

      compressImage(rawDataUrl).then((dataUrl) => fetch("/api/extract-from-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          data_url: dataUrl,
          premises: {
            name: premises.name,
            address: premises.address,
            use: premises.use,
            responsible_person: premises.responsible_person,
          },
          extract: "measures",
        }),
      })
        .then((res) => {
          if (!res.ok) throw new Error("Extraction failed");
          return res.json();
        })
        .then((data: { measures: { description: string }[] }) => {
          if (!data.measures || data.measures.length === 0) {
            setPendingExtractions((prev) => prev.map((p) => p.id === pendingId ? { ...p, status: "empty" as const, message: "No measures found in this image" } : p));
            return;
          }
          const existingGroups = measures
            .map((m) => {
              const match = m.ref?.match(/^M-?(\d+)\./);
              return match ? parseInt(match[1], 10) : 0;
            })
            .filter((n) => n > 0);
          const groupNum =
            existingGroups.length > 0 ? Math.max(...existingGroups) + 1 : 1;
          data.measures.forEach((m, i) => {
            const photo: MeasurePhoto = {
              id: crypto.randomUUID(),
              file_name: file.name,
              data_url: dataUrl,
            };
            onAdd(m.description, [], [photo], `M-${groupNum}.${i}`);
          });
          setPendingExtractions((prev) => prev.filter((p) => p.id !== pendingId));
        })
        .catch((err) => {
          console.error("Measure extraction error:", err);
          setPendingExtractions((prev) => prev.map((p) => p.id === pendingId ? { ...p, status: "error" as const, message: "Failed to extract measures" } : p));
        }));
    };
    reader.readAsDataURL(file);
  }

  const photoMap = new Map(photos.map((p) => [p.id, p]));

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-slate-400"
          >
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </svg>
          Measures in Place
          {measures.length > 0 && (
            <span className="text-xs font-normal text-slate-500 bg-slate-100 rounded-full px-2 py-0.5">
              {measures.length}
            </span>
          )}
        </h2>
        <div className="flex items-center gap-2">
          <input
            ref={imageInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleImageExtract}
          />
          <button
            onClick={() => imageInputRef.current?.click()}
            className="bg-slate-800 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-slate-700 transition-colors inline-flex items-center gap-1.5"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
              <circle cx="9" cy="9" r="2" />
              <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
            </svg>
            From image
          </button>
          {!showForm && (
            <button
              onClick={() => setShowForm(true)}
              className="border border-slate-300 text-slate-700 px-4 py-2 rounded-md text-sm font-medium hover:bg-slate-50 transition-colors"
            >
              Add manually
            </button>
          )}
        </div>
      </div>

      {(measures.length > 0 || pendingExtractions.length > 0) && (
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden mb-4 shadow-sm">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80">
                <th className="px-5 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider w-16">
                  Ref
                </th>
                <th className="px-5 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Description and Locations
                </th>
                <th className="px-5 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider w-48">
                  Images
                </th>
                <th className="px-5 py-3 w-8"></th>
              </tr>
            </thead>
            <tbody>
              {measures.map((m) => (
                <MeasureRow
                  key={m.id}
                  measure={m}
                  photoMap={photoMap}
                  onUpdate={onUpdate}
                  onAddPhoto={onAddPhoto}
                  onRemovePhoto={onRemovePhoto}
                  onDelete={onDelete}
                  onViewImage={(src, alt) => setLightbox({ src, alt })}
                />
              ))}
              {pendingExtractions.map((p) => (
                <tr key={p.id} className={`border-b border-slate-100 last:border-0 align-top ${p.status === "empty" || p.status === "error" ? "bg-red-50" : ""}`}>
                  <td className="px-4 py-3">
                    {p.status === "loading" ? (
                      <div className="w-5 h-5 rounded-full border-2 border-slate-300 border-t-slate-600 animate-spin" />
                    ) : p.status === "error" ? (
                      <span className="text-red-500 text-sm">!</span>
                    ) : (
                      <span className="text-slate-400 text-sm">&mdash;</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-sm italic ${p.status === "error" ? "text-red-500" : "text-slate-400"}`}>
                      {p.status === "loading" ? "Extracting measures..." : p.message}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={p.dataUrl}
                      alt={p.fileName}
                      className="w-14 h-10 object-cover rounded border border-slate-200 opacity-50"
                    />
                  </td>
                  <td className="px-4 py-3 text-right">
                    {p.status !== "loading" && (
                      <button
                        onClick={() => setPendingExtractions((prev) => prev.filter((x) => x.id !== p.id))}
                        className="text-slate-400 hover:text-red-600 text-xs transition-colors"
                        title="Dismiss"
                      >
                        x
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleAdd}
          className="bg-white border border-slate-200 rounded-lg p-5 mb-4"
        >
          <h3 className="text-sm font-semibold text-slate-900 mb-3">
            New Measure
          </h3>
          <div className="mb-4">
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Description and Location <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Category L5 detection and warning system covering the bin store and plant room:&#10; • Control panel located in the plant room&#10; • Detection in the plant room and bin store"
              className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
            />
          </div>
          {photos.length > 0 && (
            <div className="mb-4">
              <label className="block text-xs font-medium text-slate-700 mb-2">
                Link Images
              </label>
              <div className="flex flex-wrap gap-2">
                {photos.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => togglePhoto(p.id)}
                    className={`flex items-center gap-1.5 border rounded px-2 py-1 text-xs transition-colors ${
                      selectedPhotoIds.includes(p.id)
                        ? "border-slate-800 bg-slate-800 text-white"
                        : "border-slate-300 text-slate-600 hover:border-slate-500"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={p.data_url}
                      alt=""
                      className="w-6 h-6 object-cover rounded"
                    />
                    {p.file_name}
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className="flex gap-3">
            <button
              type="submit"
              disabled={!description.trim()}
              className="bg-slate-800 text-white px-5 py-2 rounded-md text-sm font-medium hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Save measure
            </button>
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setDescription("");
                setSelectedPhotoIds([]);
              }}
              className="border border-slate-300 text-slate-700 px-5 py-2 rounded-md text-sm font-medium hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {!showForm && measures.length === 0 && (
        <div className="bg-white border border-dashed border-slate-300 rounded-lg p-8 text-center mb-4">
          <p className="text-slate-600 text-sm font-medium">
            No measures recorded yet
          </p>
          <p className="text-slate-400 text-xs mt-1">
            Add fire detection, suppression, and escape measures
          </p>
        </div>
      )}

      {lightbox && (
        <ImageLightbox
          src={lightbox.src}
          alt={lightbox.alt}
          onClose={() => setLightbox(null)}
        />
      )}
    </div>
  );
}
