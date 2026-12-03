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
                className="flex flex-col items-center gap-4 rounded-[24px] border border-dashed border-line px-6 py-12 text-center"
            >
                <p className="max-w-md text-[13px] leading-relaxed text-muted sm:text-sm">
                    {emptyMessage}
                </p>
                <button
                    type="button"
                    onClick={onReset}
                    className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full bg-obsidian px-6 py-3 text-[12px] font-semibold text-white transition-colors duration-300 hover:bg-lime hover:text-obsidian"
                >
                    Show all
                </button>
            </div>
        );
    }

    return (
        <ul className="grid grid-cols-1 gap-3">
            {items.map((item, index) => (
                <KartuTipeRow
                    key={`${item.category}-${item.id}`}
                    photo={item.photo}
                    nomor={String(index + 1).padStart(2, "0")}
                    title={item.title}
                    href={item.href}
                    deskripsi={item.deskripsi}
                    marker={item.marker}
                />
            ))}
        </ul>
    );
}
