"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  addRoleItemAction,
  deleteRoleItemAction,
} from "@/app/admin/settings-actions";
import Toast from "@/components/admin/Toast";
import type { RoleRow, SettingsActionState } from "@/types/project";

const initialState: SettingsActionState = {
  status: "idle",
  message: "",
  fieldErrors: {},
};

export default function RolesManager({ roles }: { roles: RoleRow[] }) {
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
          Roles ({roles.length})
        </h2>
        <p className="mt-1 text-[13px] text-cms-ink-soft">
          Manage your engineering &amp; research roles shown on Home and About.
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
                () => addRoleItemAction(draft),
                () => setDraft("")
              );
            }
          }}
          maxLength={50}
          placeholder="e.g. AI Engineer, Tech Lead"
        />
        <button
          type="button"
          disabled={isPending}
          onClick={() =>
            runAction(
              () => addRoleItemAction(draft),
              () => setDraft("")
            )
          }
          className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center rounded-[8px] bg-cms-btn px-4 text-[13px] font-medium text-cms-btn-ink transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          Add role
        </button>
      </div>

      {roles.length > 0 ? (
        <ul className="flex flex-wrap gap-2">
          {roles.map((role) => (
            <li
              key={role.id}
              className="inline-flex items-center gap-2 rounded-[6px] border border-cms-line bg-cms-surface-2 px-3 py-1 text-[13px] font-medium text-cms-ink"
            >
              <span>{role.name}</span>
              <button
                type="button"
                disabled={isPending}
                onClick={() => runAction(() => deleteRoleItemAction(role.id))}
                aria-label={`Delete ${role.name}`}
                className="cursor-pointer text-cms-muted hover:text-cms-danger disabled:opacity-50"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-[13px] text-cms-muted">No roles added yet.</p>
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
