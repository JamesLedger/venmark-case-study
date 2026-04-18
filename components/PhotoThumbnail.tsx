"use client";

import { Photo } from "@/lib/types";

type Props = {
  photo: Photo;
  onLocationHintChange: (hint: string) => void;
  onRemove: () => void;
};

function StatusBadge({ photo }: { photo: Photo }) {
  if (photo.error) {
    return (
      <span className="inline-block px-2 py-0.5 text-xs font-medium rounded bg-red-100 text-red-700">
        Error
      </span>
    );
  }
  if (photo.analysis) {
    return (
      <span className="inline-block px-2 py-0.5 text-xs font-medium rounded bg-green-100 text-green-700">
        Done
      </span>
    );
  }
  return (
    <span className="inline-block px-2 py-0.5 text-xs font-medium rounded bg-slate-100 text-slate-600">
      Pending
    </span>
  );
}

export default function PhotoThumbnail({ photo, onLocationHintChange, onRemove }: Props) {
  return (
    <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
      <div className="relative">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={photo.data_url}
          alt={photo.file_name}
          className="w-full h-40 object-cover"
        />
        <button
          type="button"
          onClick={onRemove}
          className="absolute top-1 right-1 bg-white/80 hover:bg-white rounded-full w-6 h-6 flex items-center justify-center text-slate-500 hover:text-red-600 text-xs"
        >
          x
        </button>
      </div>
      <div className="p-3 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs text-slate-500 truncate max-w-[60%]">
            {photo.file_name}
          </span>
          <StatusBadge photo={photo} />
        </div>
        <input
          type="text"
          placeholder="Location hint (e.g. 2nd floor corridor)"
          value={photo.location_hint}
          onChange={(e) => onLocationHintChange(e.target.value)}
          className="w-full border border-slate-200 rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-slate-400"
        />
        {photo.error && (
          <p className="text-xs text-red-600">{photo.error}</p>
        )}
      </div>
    </div>
  );
}
