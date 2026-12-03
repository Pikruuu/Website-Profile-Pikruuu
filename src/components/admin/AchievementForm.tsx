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
    "w-full border border-line bg-surface px-3 py-2.5 font-body text-sm text-hitam outline-none transition-colors placeholder:text-muted/60 focus:border-lime-600";
const labelClass =
    "font-body text-[10px] uppercase tracking-[0.18em] text-muted";
const hintClass = "font-body text-[10px] leading-relaxed text-muted";
const fileClass =
    "block w-full cursor-pointer border border-line bg-surface px-3 py-2.5 font-body text-[11px] text-muted file:mr-3 file:cursor-pointer file:border-0 file:bg-hitam file:px-3 file:py-1.5 file:font-body file:text-[10px] file:uppercase file:tracking-[0.14em] file:text-putih hover:border-lime-600";

export default function AchievementForm({
    mode,
    achievement,
}: AchievementFormProps) {
    const router = useRouter();
    const action =
        mode === "edit"
            ? updateAchievementAction
            : createAchievementAction;
    const [state, formAction, pending] = useActionState(
        action,
        initialState
    );
    const [dismissedState, setDismissedState] =
        useState<AchievementActionState | null>(null);
    const [certificateFileName, setCertificateFileName] = useState<
        string | null
    >(null);
    const [certificateError, setCertificateError] = useState<
        string | null
    >(null);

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

    const certificateFieldError =
        certificateError ?? fieldError("certificate");

    return (
        <div className="mx-auto w-full max-w-4xl">
            <div className="mb-6 flex flex-col gap-3 border-b border-line pb-5 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <Link
                        href="/admin"
                        className="inline-flex min-h-9 items-center justify-center gap-2 border border-hitam bg-hitam px-4 py-2 font-body text-[10px] uppercase tracking-[0.16em] text-putih transition-colors hover:border-lime-600 hover:bg-lime"
                    >
                        <span aria-hidden="true">←</span> Dashboard
                    </Link>
                    <h1 className="mt-3 font-display text-2xl leading-tight sm:text-3xl">
                        {mode === "edit"
                            ? "Edit Achievement"
                            : "Add Achievement"}
                        <span className="text-lime-600">.</span>
                    </h1>
                </div>
                <p className="max-w-md font-body text-[13px] leading-relaxed text-muted">
                    {mode === "edit"
                        ? "Update the achievement details. The old certificate is automatically replaced if you upload a new file."
                        : "Add a title, description, team members, and upload a certificate in PDF format."}
                </p>
            </div>

            <form
                action={formAction}
                className="rounded-[24px] border border-line bg-surface p-5 shadow-sm sm:p-7"
            >
                {achievement ? (
                    <input type="hidden" name="id" value={achievement.id} />
                ) : null}

                <div className="grid gap-5 sm:grid-cols-2">
                    <label className="flex flex-col gap-2 sm:col-span-2">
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
                            <span className="font-body text-[11px] text-lime-600">
                                {fieldError("title")}
                            </span>
                        ) : null}
                    </label>

                    <label className="flex flex-col gap-2 sm:col-span-2">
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
                            <span className="font-body text-[11px] text-lime-600">
                                {fieldError("description")}
                            </span>
                        ) : null}
                    </label>

                    <label className="flex flex-col gap-2 sm:col-span-2">
                        <span className={labelClass}>
                            Team members / partners
                        </span>
                        <input
                            className={fieldClass}
                            name="team_members"
                            defaultValue={achievement?.team_members.join(
                                ", "
                            )}
                            maxLength={1500}
                            placeholder="Name 1, Name 2, Name 3"
                        />
                        <span className={hintClass}>
                            Separate with commas. Leave empty if individual.
                        </span>
                        {fieldError("team_members") ? (
                            <span className="font-body text-[11px] text-lime-600">
                                {fieldError("team_members")}
                            </span>
                        ) : null}
                    </label>

                    <div className="flex flex-col gap-3 sm:col-span-2">
                        <span className={labelClass}>Certificate PDF</span>
                        <div className="flex min-h-24 w-full flex-col justify-center gap-2 border border-line bg-surface-2 px-4 py-5">
                            {certificateFileName ? (
                                <>
                                    <p className="font-body text-[9px] uppercase tracking-[0.16em] text-muted">
                                        File selected
                                    </p>
                                    <p className="font-body text-[12px] leading-relaxed [overflow-wrap:anywhere]">
                                        {certificateFileName}
                                    </p>
                                </>
                            ) : achievement?.certificate_url ? (
                                <a
                                    href={achievement.certificate_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-fit border-b border-line pb-1 font-body text-[10px] uppercase tracking-[0.16em] transition-colors hover:border-lime-600 hover:text-lime-600"
                                >
                                    View current certificate ↗
                                </a>
                            ) : (
                                <p className="font-body text-[11px] uppercase tracking-[0.14em] text-muted">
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
                        <span className={hintClass}>
                            PDF. Maximum 5 MB.
                        </span>
                        {certificateFieldError ? (
                            <span className="font-body text-[11px] text-lime-600">
                                {certificateFieldError}
                            </span>
                        ) : null}
                    </div>

                    <label className="flex flex-col gap-2 sm:col-span-2">
                        <span className={labelClass}>
                            Certificate URL (optional)
                        </span>
                        <input
                            className={fieldClass}
                            type="url"
                            name="certificate_url"
                            defaultValue={
                                achievement?.certificate_url ?? ""
                            }
                            maxLength={500}
                            placeholder="https://..."
                        />
                        <span className={hintClass}>
                            External PDF link. An uploaded certificate takes
                            priority. Leave empty to remove the certificate.
                        </span>
                        {fieldError("certificate_url") ? (
                            <span className="font-body text-[11px] text-lime-600">
                                {fieldError("certificate_url")}
                            </span>
                        ) : null}
                    </label>
                </div>

                <div className="mt-7 flex flex-col-reverse gap-2 border-t border-line pt-5 sm:flex-row sm:justify-end">
                    <Link
                        href="/admin"
                        className="inline-flex min-h-10 items-center justify-center border border-line px-4 py-2.5 font-body text-[10px] uppercase tracking-[0.16em] transition-colors hover:border-lime-600"
                    >
                        Cancel
                    </Link>
                    <button
                        type="submit"
                        disabled={pending}
                        className="inline-flex min-h-10 items-center justify-center gap-2 border border-hitam bg-hitam px-5 py-2.5 font-body text-[10px] uppercase tracking-[0.16em] text-putih transition-colors hover:border-lime-600 hover:bg-lime disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {pending
                            ? "Saving..."
                            : mode === "edit"
                              ? "Save Changes"
                              : "Add Achievement"}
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
