"use client";

import { KartuTipeRow } from "@/components/Kartu";
import type { CollectionItem } from "@/lib/projects";

interface CollectionGridProps {
  items: readonly CollectionItem[];
  emptyMessage: string;
  onReset: () => void;
}

export default function CollectionGrid({
  items,
  emptyMessage,
  onReset,
}: CollectionGridProps) {
  if (items.length === 0) {
    return (
      <div
        role="status"
        className="flex flex-col items-center gap-4 rounded-[12px] border border-dashed border-line bg-surface px-6 py-12 text-center"
      >
        <p className="max-w-md text-[14px] leading-relaxed text-muted">
          {emptyMessage}
        </p>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex h-10 cursor-pointer items-center justify-center rounded-full bg-ink px-5 text-[14px] font-medium text-canvas transition-opacity duration-200 hover:opacity-90"
        >
          Show all
        </button>
      </div>
    );
  }

  return (
    <ul className="flex flex-col gap-5">
      {items.map((item, index) => (
        <KartuTipeRow
          key={`${item.category}-${item.id}`}
          photo={item.photo}
          nomor={String(index + 1)}
          title={item.title}
          href={item.href}
          deskripsi={item.deskripsi}
          marker={item.marker}
          category={item.category}
          categoryLabel={item.categoryLabel}
          isPublication={item.kind === "publication"}
          techStack={item.techStack}
          periodLabel={item.periodLabel}
          statusLabel={item.statusLabel}
          evidenceCount={item.evidenceCount}
        />
      ))}
    </ul>
  );
}
