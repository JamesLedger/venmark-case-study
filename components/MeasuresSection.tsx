"use client";

import { useRef, useState } from "react";
import { Measure, MeasurePhoto, Photo } from "@/lib/types";

function MeasureRow({
  measure,
  photoMap,
  onUpdate,
  onAddPhoto,
  onRemovePhoto,
  onDelete,
}: {
  measure: Measure;
  photoMap: Map<string, Photo>;
  onUpdate: (id: string, fields: Partial<Pick<Measure, "description" | "photo_ids" | "photos">>) => void;
  onAddPhoto: (measureId: string, photo: MeasurePhoto) => void;
  onRemovePhoto: (measureId: string, photoId: string) => void;
  onDelete: (id: string) => void;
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
  const linkedPhotos = measure.photo_ids.map((id) => photoMap.get(id)).filter(Boolean) as Photo[];
  const hasAnyPhoto = directPhotos.length > 0 || linkedPhotos.length > 0;

  return (
    <tr className="border-b border-slate-100 last:border-0 align-top">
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
              <button onClick={save} className="text-xs bg-slate-800 text-white px-3 py-1 rounded hover:bg-slate-700 transition-colors">Save</button>
              <button onClick={() => { setEditing(false); setDraft(measure.description); }} className="text-xs border border-slate-300 text-slate-600 px-3 py-1 rounded hover:bg-slate-50 transition-colors">Cancel</button>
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
                className="w-14 h-10 object-cover rounded border border-slate-200"
              />
              <button
                onClick={() => onRemovePhoto(measure.id, p.id)}
                className="absolute -top-1 -right-1 hidden group-hover:flex items-center justify-center w-4 h-4 bg-red-600 text-white rounded-full text-xs leading-none"
                title="Remove photo"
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
              className="w-14 h-10 object-cover rounded border border-slate-200 opacity-75"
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
          + Upload photo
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
  onAdd,
  onUpdate,
  onAddPhoto,
  onRemovePhoto,
  onDelete,
}: {
  measures: Measure[];
  photos: Photo[];
  onAdd: (description: string, photo_ids: string[]) => void;
  onUpdate: (id: string, fields: Partial<Pick<Measure, "description" | "photo_ids" | "photos">>) => void;
  onAddPhoto: (measureId: string, photo: MeasurePhoto) => void;
  onRemovePhoto: (measureId: string, photoId: string) => void;
  onDelete: (id: string) => void;
}) {
  const [showForm, setShowForm] = useState(false);
  const [description, setDescription] = useState("");
  const [selectedPhotoIds, setSelectedPhotoIds] = useState<string[]>([]);

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    onAdd(description.trim(), selectedPhotoIds);
    setDescription("");
    setSelectedPhotoIds([]);
    setShowForm(false);
  }

  function togglePhoto(id: string) {
    setSelectedPhotoIds((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  }

  const photoMap = new Map(photos.map((p) => [p.id, p]));

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-400"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
          Measures in Place
          {measures.length > 0 && (
            <span className="text-xs font-normal text-slate-500 bg-slate-100 rounded-full px-2 py-0.5">{measures.length}</span>
          )}
        </h2>
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="bg-slate-800 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-slate-700 transition-colors"
          >
            Add measure
          </button>
        )}
      </div>

      {measures.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden mb-4 shadow-sm">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80">
                <th className="px-5 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Description and Locations</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider w-48">Photographs</th>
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
                />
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
          <h3 className="text-sm font-semibold text-slate-900 mb-3">New Measure</h3>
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
              <label className="block text-xs font-medium text-slate-700 mb-2">Link Photographs</label>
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
                    <img src={p.data_url} alt="" className="w-6 h-6 object-cover rounded" />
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
              onClick={() => { setShowForm(false); setDescription(""); setSelectedPhotoIds([]); }}
              className="border border-slate-300 text-slate-700 px-5 py-2 rounded-md text-sm font-medium hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {!showForm && measures.length === 0 && (
        <div className="bg-white border border-dashed border-slate-300 rounded-lg p-8 text-center mb-4">
          <p className="text-slate-600 text-sm font-medium">No measures recorded yet</p>
          <p className="text-slate-400 text-xs mt-1">Add fire detection, suppression, and escape measures</p>
        </div>
      )}
    </div>
  );
}
