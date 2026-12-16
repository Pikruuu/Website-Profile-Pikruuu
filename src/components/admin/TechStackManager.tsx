"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  addTechStackItemAction,
  deleteTechStackItemAction,
} from "@/app/admin/settings-actions";
import Toast from "@/components/admin/Toast";
import type { SettingsActionState, TechStackRow } from "@/types/project";

const initialState: SettingsActionState = {
  status: "idle",
  message: "",
  fieldErrors: {},
};

export default function TechStackManager({
  techStack,
}: {
  techStack: TechStackRow[];
}) {
  const router = useRouter();
  const [draft, setDraft] = useState("");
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

  return (
    <section className="flex flex-col gap-5 rounded-[12px] border border-cms-line bg-cms-surface p-5 shadow-control sm:p-6">
      <div>
        <h2 className="text-[18px] font-semibold text-cms-ink">
          Tech stack ({techStack.length})
        </h2>
        <p className="mt-1 text-[13px] text-cms-ink-soft">
          Manage technical skills and tools stored in Supabase.
        </p>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          className="h-10 flex-1 rounded-[8px] border border-cms-line bg-cms-surface-2 px-3 text-[14px] text-cms-ink outline-none focus:border-cms-accent focus:bg-cms-surface"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              runAction(
                () => addTechStackItemAction(draft),
                () => setDraft("")
              );
            }
          }}
          maxLength={50}
          placeholder="e.g. PyTorch, Docker, TypeScript"
        />
        <button
          type="button"
          disabled={isPending}
          onClick={() =>
            runAction(
              () => addTechStackItemAction(draft),
              () => setDraft("")
            )
          }
          className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center rounded-[8px] bg-cms-btn px-4 text-[13px] font-medium text-cms-btn-ink transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          Add skill
        </button>
      </div>

      {techStack.length > 0 ? (
        <ul className="flex flex-wrap gap-2">
          {techStack.map((item) => (
            <li
              key={item.id}
              className="inline-flex items-center gap-2 rounded-[6px] border border-cms-line bg-cms-surface-2 px-3 py-1 text-[13px] font-medium text-cms-ink"
            >
              <span>{item.name}</span>
              <button
                type="button"
                disabled={isPending}
                onClick={() =>
                  runAction(() => deleteTechStackItemAction(item.id))
                }
                aria-label={`Delete ${item.name}`}
                className="cursor-pointer text-cms-muted hover:text-cms-danger disabled:opacity-50"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-[13px] text-cms-muted">No technical skills yet.</p>
      )}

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
