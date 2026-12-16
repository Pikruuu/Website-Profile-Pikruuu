"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import {
  createAchievementAction,
  updateAchievementAction,
} from "@/app/admin/achievement-actions";
import Toast from "@/components/admin/Toast";
import type {
  AchievementActionState,
  AchievementRow,
} from "@/types/project";

interface AchievementFormProps {
  mode: "create" | "edit";
  achievement?: AchievementRow;
}

const initialState: AchievementActionState = {
  status: "idle",
  message: "",
  fieldErrors: {},
};

const MAX_CERTIFICATE_SIZE = 5 * 1024 * 1024;
const CERTIFICATE_MIME_TYPE = "application/pdf";

const fieldClass =
  "w-full rounded-[8px] border border-cms-line bg-cms-surface-2 px-3 py-2 text-[14px] text-cms-ink outline-none transition-colors placeholder:text-cms-muted focus:border-cms-accent focus:bg-cms-surface";
const labelClass = "text-[13px] font-medium text-cms-ink-soft";
const hintClass = "text-[12px] leading-relaxed text-cms-muted";
const fileClass =
  "block w-full cursor-pointer rounded-[8px] border border-cms-line bg-cms-surface-2 p-1 text-[13px] text-cms-muted file:mr-3 file:cursor-pointer file:rounded-[6px] file:border file:border-cms-line file:bg-cms-surface file:px-3 file:py-1 file:text-[13px] file:font-medium file:text-cms-ink hover:border-cms-accent";

export default function AchievementForm({
  mode,
  achievement,
}: AchievementFormProps) {
  const router = useRouter();
  const action =
    mode === "edit" ? updateAchievementAction : createAchievementAction;
  const [state, formAction, pending] = useActionState(action, initialState);
  const [dismissedState, setDismissedState] =
    useState<AchievementActionState | null>(null);
  const [certificateFileName, setCertificateFileName] = useState<string | null>(
    null
  );
  const [certificateError, setCertificateError] = useState<string | null>(null);

  const activeToast =
    state.status === "error" && state !== dismissedState
      ? { message: state.message, tone: "error" as const }
      : state.status === "success" && state !== dismissedState
        ? { message: state.message, tone: "success" as const }
        : null;

  useEffect(() => {
    if (state.status !== "success") {
      return;
    }

    router.replace("/admin");
    router.refresh();
  }, [state, router]);

  const fieldError = (name: string): string | null =>
    state.fieldErrors[name]?.[0] ?? null;

  const handleCertificateChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) {
      setCertificateFileName(null);
      setCertificateError(null);
      return;
    }

    if (file.type !== CERTIFICATE_MIME_TYPE) {
      setCertificateError("Certificate must be in PDF format.");
      setCertificateFileName(null);
      event.target.value = "";
      return;
    }

    if (file.size > MAX_CERTIFICATE_SIZE) {
      setCertificateError("Certificate size must be at most 5 MB.");
      setCertificateFileName(null);
      event.target.value = "";
      return;
    }

    setCertificateFileName(file.name);
    setCertificateError(null);
  };

  const certificateFieldError = certificateError ?? fieldError("certificate");

  return (
    <div className="mx-auto w-full max-w-4xl">
      <div className="mb-6 flex flex-col gap-3 pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link
            href="/admin"
            className="inline-flex h-9 items-center justify-center gap-2 rounded-[8px] border border-cms-line bg-cms-surface px-3.5 text-[13px] font-medium text-cms-ink shadow-control transition-colors hover:border-cms-accent"
          >
            <span aria-hidden="true">←</span> Dashboard
          </Link>
          <h1 className="mt-4 font-display text-[32px] font-normal leading-tight text-cms-ink">
            {mode === "edit" ? "Edit achievement" : "Add achievement"}
          </h1>
        </div>
        <p className="max-w-md text-[14px] leading-relaxed text-cms-ink-soft">
          {mode === "edit"
            ? "Update the achievement details. The old certificate is automatically replaced if you upload a new file."
            : "Add a title, description, date, team members, and upload a certificate in PDF format."}
        </p>
      </div>

      <form
        action={formAction}
        className="rounded-[12px] border border-cms-line bg-cms-surface p-5 shadow-control sm:p-7"
      >
        {achievement ? (
          <input type="hidden" name="id" value={achievement.id} />
        ) : null}

        <div className="grid gap-5 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5 sm:col-span-2">
            <span className={labelClass}>Achievement title</span>
            <input
              className={fieldClass}
              name="title"
              defaultValue={achievement?.title ?? ""}
              required
              maxLength={160}
              autoFocus
              placeholder="1st place in a competition..."
            />
            {fieldError("title") ? (
              <span className="text-[12px] text-cms-danger">
                {fieldError("title")}
              </span>
            ) : null}
          </label>

          <label className="flex flex-col gap-1.5">
            <span className={labelClass}>Achieved date</span>
            <input
              className={fieldClass}
              type="date"
              name="achieved_at"
              defaultValue={achievement?.achieved_at ?? ""}
            />
            <span className={hintClass}>
              Used to sort and display the award year.
            </span>
            {fieldError("achieved_at") ? (
              <span className="text-[12px] text-cms-danger">
                {fieldError("achieved_at")}
              </span>
            ) : null}
          </label>

          <label className="flex flex-col gap-1.5">
            <span className={labelClass}>Team members / partners</span>
            <input
              className={fieldClass}
              name="members"
              defaultValue={achievement?.members.join(", ") ?? ""}
              maxLength={1500}
              placeholder="Name 1, Name 2, Name 3"
            />
            <span className={hintClass}>
              Separate with commas. Leave empty if individual.
            </span>
            {fieldError("members") ? (
              <span className="text-[12px] text-cms-danger">
                {fieldError("members")}
              </span>
            ) : null}
          </label>

          <label className="flex flex-col gap-1.5 sm:col-span-2">
            <span className={labelClass}>Description</span>
            <textarea
              className={`${fieldClass} min-h-24 resize-y`}
              name="description"
              defaultValue={achievement?.description ?? ""}
              maxLength={1000}
              rows={4}
              placeholder="A short description of the achievement..."
            />
            {fieldError("description") ? (
              <span className="text-[12px] text-cms-danger">
                {fieldError("description")}
              </span>
            ) : null}
          </label>

          <div className="flex flex-col gap-2 sm:col-span-2">
            <span className={labelClass}>Certificate PDF</span>
            <div className="flex min-h-20 w-full flex-col justify-center gap-1.5 rounded-[8px] border border-cms-line bg-cms-surface-2 px-4 py-4">
              {certificateFileName ? (
                <>
                  <p className="text-[12px] font-medium text-cms-muted">
                    File selected
                  </p>
                  <p className="text-[13px] text-cms-ink [overflow-wrap:anywhere]">
                    {certificateFileName}
                  </p>
                </>
              ) : achievement?.certificate_url ? (
                <a
                  href={achievement.certificate_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-fit border-b border-cms-accent pb-0.5 text-[13px] font-medium text-cms-accent hover:opacity-80"
                >
                  View current certificate ↗
                </a>
              ) : (
                <p className="text-[13px] text-cms-muted">
                  No PDF certificate yet
                </p>
              )}
            </div>
            <input
              className={fileClass}
              type="file"
              name="certificate"
              accept="application/pdf"
              onChange={handleCertificateChange}
            />
            <span className={hintClass}>PDF. Maximum 5 MB.</span>
            {certificateFieldError ? (
              <span className="text-[12px] text-cms-danger">
                {certificateFieldError}
              </span>
            ) : null}
          </div>

          <label className="flex flex-col gap-1.5 sm:col-span-2">
            <span className={labelClass}>Certificate URL (optional)</span>
            <input
              className={fieldClass}
              type="url"
              name="certificate_url"
              defaultValue={achievement?.certificate_url ?? ""}
              maxLength={500}
              placeholder="https://..."
            />
            <span className={hintClass}>
              External PDF link. An uploaded certificate takes priority. Leave
              empty to remove the certificate.
            </span>
            {fieldError("certificate_url") ? (
              <span className="text-[12px] text-cms-danger">
                {fieldError("certificate_url")}
              </span>
            ) : null}
          </label>
        </div>

        <div className="mt-7 flex flex-col-reverse gap-2 border-t border-cms-line pt-5 sm:flex-row sm:justify-end">
          <Link
            href="/admin"
            className="inline-flex h-10 items-center justify-center rounded-[8px] border border-cms-line bg-cms-surface-2 px-4 text-[14px] font-medium text-cms-ink transition-colors hover:border-cms-accent"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={pending}
            className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-[8px] bg-cms-btn px-5 text-[14px] font-medium text-cms-btn-ink transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {pending
              ? "Saving..."
              : mode === "edit"
                ? "Save changes"
                : "Add achievement"}
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </form>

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
