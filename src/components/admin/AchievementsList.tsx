"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteAchievementAction } from "@/app/admin/achievement-actions";
import Toast from "@/components/admin/Toast";
import type {
    AchievementActionState,
    AchievementRow,
} from "@/types/project";

const dateFormatter = new Intl.DateTimeFormat("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
});

export default function AchievementsList({
    achievements,
}: {
    achievements: AchievementRow[];
}) {
    const router = useRouter();
    const [deleteState, setDeleteState] =
        useState<AchievementActionState | null>(null);
    const [deletePending, startDeleteTransition] = useTransition();

    const handleDelete = (achievement: AchievementRow) => {
        const confirmed = window.confirm(
            `Delete achievement "${achievement.title}"?`
        );

        if (!confirmed) {
            return;
        }

        startDeleteTransition(() => {
            void (async () => {
                const result = await deleteAchievementAction(
                    achievement.id
                );
                setDeleteState(result);

                if (result.status === "success") {
                    router.refresh();
                }
            })();
        });
    };

    return (
        <div className="flex flex-col gap-3">
            {achievements.length === 0 ? (
                <div className="rounded-[24px] border border-dashed border-line px-5 py-10 text-center">
                    <p className="font-body text-[12px] leading-relaxed text-muted">
                        No achievements yet. Press the Add Achievement button
                        to add one.
                    </p>
                </div>
            ) : (
                <ul className="grid grid-cols-1 gap-3">
                    {achievements.map((achievement) => (
                        <li
                            key={achievement.id}
                            className="flex min-w-0 flex-col gap-4 rounded-[24px] border border-line bg-surface p-4 shadow-sm sm:flex-row sm:items-center lg:p-5"
                        >
                            <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-[14px] bg-surface-2 sm:w-40">
                                {achievement.thumbnail_url ? (
                                    <Image
                                        src={achievement.thumbnail_url}
                                        alt={achievement.title}
                                        width={320}
                                        height={200}
                                        sizes="(max-width: 640px) 100vw, 160px"
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <span className="flex h-full w-full items-center justify-center text-2xl text-lime-600">
                                        ✦
                                    </span>
                                )}
                            </div>

                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="rounded-full bg-surface-2 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-muted">
                                        {dateFormatter.format(
                                            new Date(achievement.created_at)
                                        )}
                                    </span>
                                    {achievement.certificate_url ? (
                                        <span className="rounded-full bg-lime/20 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-lime-600">
                                            Certificate
                                        </span>
                                    ) : null}
                                </div>
                                <h4 className="mt-2 text-lg font-bold leading-snug [overflow-wrap:anywhere]">
                                    {achievement.title}
                                </h4>
                                {achievement.description ? (
                                    <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-muted">
                                        {achievement.description}
                                    </p>
                                ) : null}
                                {achievement.team_members.length > 0 ? (
                                    <p className="mt-1 line-clamp-1 text-[11px] leading-relaxed text-muted">
                                        <span className="font-semibold text-ink">
                                            Team:
                                        </span>{" "}
                                        {achievement.team_members.join(", ")}
                                    </p>
                                ) : null}
                            </div>

                            <div className="flex items-center gap-2">
                                <Link
                                    href={`/admin/achievements/${achievement.id}/edit`}
                                    className="inline-flex min-h-10 items-center justify-center rounded-full border border-line bg-surface-2 px-5 py-2 text-[11px] font-semibold transition-colors hover:border-lime-600 hover:text-ink"
                                >
                                    Edit
                                </Link>
                                <button
                                    type="button"
                                    onClick={() => handleDelete(achievement)}
                                    disabled={deletePending}
                                    className="inline-flex min-h-10 items-center justify-center rounded-full border border-lime-600/30 px-5 py-2 text-[11px] font-semibold text-lime-600 transition-colors hover:border-lime-600 hover:bg-lime hover:text-obsidian disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    Delete
                                </button>
                            </div>
                        </li>
                    ))}
                </ul>
            )}

            {deleteState ? (
                <Toast
                    message={deleteState.message}
                    tone={
                        deleteState.status === "success"
                            ? "success"
                            : "error"
                    }
                    onClose={() => setDeleteState(null)}
                />
            ) : null}
        </div>
    );
}
