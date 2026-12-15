"use client";

import { useState, useTransition } from "react";
import { updateTechnologiesAction } from "@/app/admin/settings-actions";
import Toast from "@/components/admin/Toast";
import type { SettingsActionState } from "@/types/project";

const initialState: SettingsActionState = {
  status: "idle",
  message: "",
  fieldErrors: {},
};

const MAX_ITEMS = 30;
const MAX_LENGTH = 40;

export default function TechnologiesForm({
  initialTechnologies,
}: {
  initialTechnologies: string[];
}) {
  const [technologies, setTechnologies] =
    useState<string[]>(initialTechnologies);
  const [draft, setDraft] = useState("");
  const [addError, setAddError] = useState<string | null>(null);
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

  const persist = (next: string[], previous: string[]) => {
    setTechnologies(next);
    setState(initialState);
    startTransition(async () => {
      const result = await updateTechnologiesAction(next);
      setState(result);

      if (result.status === "error") {
        setTechnologies(previous);
      }
    });
  };

  const addTechnology = () => {
    if (isPending) {
      return;
    }

    const value = draft.trim();

    if (!value) {
      setAddError("Technology name cannot be empty.");
      return;
    }

    if (value.length > MAX_LENGTH) {
      setAddError(`Technology name must be at most ${MAX_LENGTH} characters.`);
      return;
    }

    if (technologies.length >= MAX_ITEMS) {
      setAddError(`Maximum of ${MAX_ITEMS} technologies.`);
      return;
    }

    if (
      technologies.some((item) => item.toLowerCase() === value.toLowerCase())
    ) {
      setAddError("This technology already exists.");
      return;
    }

    const previous = technologies;
    const next = [...technologies, value];
    setDraft("");
    setAddError(null);
    persist(next, previous);
  };

  const removeTechnology = (index: number) => {
    if (isPending) {
      return;
    }

    const previous = technologies;
    const next = technologies.filter((_, itemIndex) => itemIndex !== index);
    persist(next, previous);
  };

  const fieldError = state.fieldErrors.technologies?.[0] ?? null;
  const statusLabel = isPending
    ? "Saving..."
    : state.status === "error"
      ? "Failed to save"
      : state.status === "success"
        ? "Saved automatically"
        : "Auto-save active";

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-[12px] border border-cms-line bg-cms-surface p-5 shadow-control sm:p-6">
        <div className="flex flex-col gap-2 border-b border-cms-line pb-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[12px] font-medium text-cms-accent">
              Technologies
            </p>
            <h3 className="mt-1 font-display text-xl font-normal text-cms-ink">
              Add technology
            </h3>
          </div>
          <p className="max-w-md text-[13px] leading-relaxed text-cms-ink-soft">
            Add the tools or languages you use. Changes are saved automatically.
          </p>
        </div>

        <div className="mt-4 flex flex-col gap-1.5">
          <label
            htmlFor="technology-draft"
            className="text-[13px] font-medium text-cms-ink-soft"
          >
            Technology name
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              id="technology-draft"
              className="h-10 w-full rounded-[8px] border border-cms-line bg-cms-surface-2 px-3 text-[14px] text-cms-ink outline-none transition-colors placeholder:text-cms-muted focus:border-cms-accent focus:bg-cms-surface"
              type="text"
              value={draft}
              onChange={(event) => {
                setDraft(event.target.value);
                setAddError(null);
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  addTechnology();
                }
              }}
              maxLength={MAX_LENGTH}
              placeholder="e.g. Next.js, Python, Figma"
            />
            <button
              type="button"
              onClick={addTechnology}
              disabled={isPending}
              className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[8px] bg-cms-btn px-4 text-[14px] font-medium text-cms-btn-ink transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isPending ? "Saving..." : "Add technology"}
            </button>
          </div>
          <span className="text-[12px] text-cms-muted">
            Maximum of 30 technologies, 40 characters each.
          </span>
          {addError ? (
            <p className="text-[12px] text-cms-danger">{addError}</p>
          ) : null}
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-end gap-3">
          <span className="flex items-center gap-2 text-[12px] text-cms-muted">
            <span
              aria-hidden="true"
              className={`h-1.5 w-1.5 rounded-full ${
                state.status === "error"
                  ? "bg-cms-danger"
                  : isPending
                    ? "animate-denyut bg-cms-muted"
                    : "bg-cms-sync"
              }`}
            />
            {statusLabel}
          </span>
          <span className="text-[12px] tabular-nums text-cms-muted">
            {technologies.length}/{MAX_ITEMS}
          </span>
        </div>

        {technologies.length > 0 ? (
          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {technologies.map((technology, index) => (
              <li
                key={`${technology}-${index}`}
                className="group flex min-w-0 items-center justify-between gap-2 rounded-[8px] border border-cms-line bg-cms-surface px-4 py-2 shadow-control"
              >
                <span className="flex min-w-0 items-center gap-3">
                  <span className="text-[12px] font-medium tabular-nums text-cms-muted">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="min-w-0 text-[14px] font-medium text-cms-ink [overflow-wrap:anywhere]">
                    {technology}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => removeTechnology(index)}
                  disabled={isPending}
                  aria-label={`Delete ${technology}`}
                  className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[6px] text-base leading-none text-cms-muted transition-colors hover:text-cms-danger disabled:cursor-not-allowed disabled:opacity-50"
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <div className="rounded-[12px] border border-dashed border-cms-line px-6 py-10 text-center">
            <p className="text-[13px] text-cms-muted">
              No technologies yet. Add one through the form above.
            </p>
          </div>
        )}

        {fieldError ? (
          <p className="text-[12px] text-cms-danger">{fieldError}</p>
        ) : null}
      </div>

      {activeToast ? (
        <Toast
          message={activeToast.message}
          tone={activeToast.tone}
          onClose={() => setDismissedState(state)}
        />
      ) : null}
    </div>
  );
}
