"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  addCategoryItemAction,
  deleteCategoryItemAction,
} from "@/app/admin/settings-actions";
import Toast from "@/components/admin/Toast";
import type {
  CategoryRow,
  ProjectKind,
  SettingsActionState,
} from "@/types/project";

const initialState: SettingsActionState = {
  status: "idle",
  message: "",
  fieldErrors: {},
};

export default function CategoriesManager({
  categories,
}: {
  categories: CategoryRow[];
}) {
  const router = useRouter();
  const [label, setLabel] = useState("");
  const [kind, setKind] = useState<ProjectKind>("project");
  const [usesTechStack, setUsesTechStack] = useState(true);
  const [state, setState] = useState<SettingsActionState>(initialState);
  const [dismissedState, setDismissedState] =
    useState<SettingsActionState | null>(null);
  const [isPending, startTransition] = useTransition();

  const activeToast =
    state.status !== "idle" && state !== dismissedState
      ? {
          message: state.message,
          tone:
            state.status === "success"
              ? ("success" as const)
              : ("error" as const),
        }
      : null;

  const runAction = (
    fn: () => Promise<SettingsActionState>,
    onSuccess?: () => void
  ) => {
    if (isPending) return;
    startTransition(async () => {
      const result = await fn();
      setState(result);
      if (result.status === "success") {
        onSuccess?.();
        router.refresh();
      }
    });
  };

  const projectCategories = categories.filter((c) => c.kind === "project");
  const publicationCategories = categories.filter(
    (c) => c.kind === "publication"
  );

  const handleKindChange = (nextKind: ProjectKind) => {
    setKind(nextKind);
    setUsesTechStack(nextKind === "project");
  };

  return (
    <section className="flex flex-col gap-5 rounded-[12px] border border-cms-line bg-cms-surface p-5 shadow-control sm:p-6">
      <div>
        <h2 className="text-[18px] font-semibold text-cms-ink">
          Project &amp; publication categories ({categories.length})
        </h2>
        <p className="mt-1 text-[13px] text-cms-ink-soft">
          Add or remove filter categories for Projects and Publications.
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            className="h-10 flex-1 rounded-[8px] border border-cms-line bg-cms-surface-2 px-3 text-[14px] text-cms-ink outline-none focus:border-cms-accent focus:bg-cms-surface"
            value={label}
            onChange={(event) => setLabel(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                runAction(
                  () => addCategoryItemAction(label, kind, usesTechStack),
                  () => setLabel("")
                );
              }
            }}
            maxLength={60}
            placeholder="e.g. Desktop App or Conference Paper"
          />
          <select
            className="h-10 rounded-[8px] border border-cms-line bg-cms-surface-2 px-3 text-[13px] text-cms-ink outline-none focus:border-cms-accent"
            value={kind}
            onChange={(event) =>
              handleKindChange(event.target.value as ProjectKind)
            }
            aria-label="Category type"
          >
            <option value="project">Project category</option>
            <option value="publication">Publication category</option>
          </select>
          <button
            type="button"
            disabled={isPending}
            onClick={() =>
              runAction(
                () => addCategoryItemAction(label, kind, usesTechStack),
                () => setLabel("")
              )
            }
            className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center rounded-[8px] bg-cms-btn px-4 text-[13px] font-medium text-cms-btn-ink transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            Add category
          </button>
        </div>

        <label className="inline-flex w-fit cursor-pointer items-center gap-2 text-[13px] text-cms-ink-soft">
          <input
            type="checkbox"
            checked={usesTechStack}
            onChange={(event) => setUsesTechStack(event.target.checked)}
            className="h-4 w-4 accent-cms-accent"
          />
          <span>Show Tech stack field for items in this category</span>
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2 rounded-[10px] border border-cms-line bg-cms-surface-2/60 p-4">
          <p className="text-[12px] font-medium text-cms-muted">
            Project categories ({projectCategories.length})
          </p>
          <ul className="flex flex-wrap gap-2">
            {projectCategories.map((cat) => (
              <li
                key={cat.id}
                className="inline-flex items-center gap-2 rounded-[6px] border border-cms-line bg-cms-surface px-3 py-1 text-[13px] font-medium text-cms-ink"
              >
                <span>{cat.label}</span>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() =>
                    runAction(() => deleteCategoryItemAction(cat.id))
                  }
                  aria-label={`Delete ${cat.label}`}
                  className="cursor-pointer text-cms-muted hover:text-cms-danger disabled:opacity-50"
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-2 rounded-[10px] border border-cms-line bg-cms-surface-2/60 p-4">
          <p className="text-[12px] font-medium text-cms-muted">
            Publication categories ({publicationCategories.length})
          </p>
          <ul className="flex flex-wrap gap-2">
            {publicationCategories.map((cat) => (
              <li
                key={cat.id}
                className="inline-flex items-center gap-2 rounded-[6px] border border-cms-line bg-cms-surface px-3 py-1 text-[13px] font-medium text-cms-ink"
              >
                <span>{cat.label}</span>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() =>
                    runAction(() => deleteCategoryItemAction(cat.id))
                  }
                  aria-label={`Delete ${cat.label}`}
                  className="cursor-pointer text-cms-muted hover:text-cms-danger disabled:opacity-50"
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {activeToast ? (
        <Toast
          message={activeToast.message}
          tone={activeToast.tone}
          onClose={() => setDismissedState(state)}
        />
      ) : null}
    </section>
  );
}
