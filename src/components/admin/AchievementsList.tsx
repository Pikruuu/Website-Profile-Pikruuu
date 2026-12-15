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
  day: "numeric",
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
        const result = await deleteAchievementAction(achievement.id);
        setDeleteState(result);

        if (result.status === "success") {
          router.refresh();
        }
      })();
    });
  };

  return (
    <section className="flex flex-col gap-4 rounded-[12px] border border-cms-line bg-cms-surface p-5 shadow-control sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[16px] font-semibold text-cms-ink">
          Achievements ({achievements.length})
        </h2>
        <Link
          href="/admin/achievements/new"
          className="inline-flex h-8 items-center justify-center rounded-[8px] border border-cms-line bg-cms-surface-2 px-3.5 text-[13px] font-medium text-cms-ink transition-colors hover:border-cms-accent"
        >
          Add achievement
        </Link>
      </div>

      {achievements.length === 0 ? (
        <div className="rounded-[8px] border border-dashed border-cms-line px-5 py-8 text-center">
          <p className="text-[13px] text-cms-muted">
            No achievements yet. Press Add achievement to create one.
          </p>
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {achievements.map((achievement) => {
            const dateLabel = dateFormatter.format(
              new Date(achievement.created_at)
            );
            const teamSummary =
              achievement.team_members.length > 0
                ? `${dateLabel}  •  ${achievement.team_members.join(", ")}`
                : dateLabel;

            return (
              <li
                key={achievement.id}
                className="flex flex-col justify-between gap-3 rounded-[8px] border border-cms-line bg-cms-surface-2 p-4"
              >
                <div className="flex items-start gap-3.5">
                  {achievement.thumbnail_url ? (
                    <div className="relative aspect-[16/10] w-20 shrink-0 overflow-hidden rounded-[6px] border border-cms-line bg-cms-surface">
                      <Image
                        src={achievement.thumbnail_url}
                        alt={achievement.title}
                        width={160}
                        height={100}
                        sizes="80px"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ) : null}

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate text-[15px] font-semibold text-cms-ink">
                        {achievement.title}
                      </h3>
                      <span
                        className={`shrink-0 rounded-[6px] px-2 py-0.5 text-[11px] font-medium ${
                          achievement.certificate_url
                            ? "bg-cms-sync/15 text-cms-sync"
                            : "border border-dashed border-cms-line text-cms-muted"
                        }`}
                      >
                        {achievement.certificate_url
                          ? "Certificate PDF"
                          : "No certificate"}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-[13px] text-cms-ink-soft">
                      {teamSummary}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2">
                  <Link
                    href={`/admin/achievements/${achievement.id}/edit`}
                    className="inline-flex h-8 items-center justify-center rounded-[8px] border border-cms-line bg-cms-surface px-3 text-[13px] font-medium text-cms-ink transition-colors hover:border-cms-accent"
                  >
                    Edit
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDelete(achievement)}
                    disabled={deletePending}
                    className="inline-flex h-8 cursor-pointer items-center justify-center rounded-[8px] border border-cms-line bg-cms-surface px-3 text-[13px] font-medium text-cms-danger transition-colors hover:border-cms-danger disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    Delete
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {deleteState ? (
        <Toast
          message={deleteState.message}
          tone={deleteState.status === "success" ? "success" : "error"}
          onClose={() => setDeleteState(null)}
        />
      ) : null}
    </section>
  );
}
