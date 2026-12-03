"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteProjectAction } from "@/app/admin/actions";
import Toast, { type ToastTone } from "@/components/admin/Toast";

interface DeleteProjectButtonProps {
    id: string;
    title: string;
}

interface ToastState {
    message: string;
    tone: ToastTone;
}

export default function DeleteProjectButton({
    id,
    title,
}: DeleteProjectButtonProps) {
    const router = useRouter();
    const [open, setOpen] = useState(false);
    const [toast, setToast] = useState<ToastState | null>(null);
    const [pending, startTransition] = useTransition();

    useEffect(() => {
        if (!open) {
            return;
        }

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setOpen(false);
            }
        };

        window.addEventListener("keydown", handleKeyDown);

        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [open]);

    const handleDelete = () => {
        startTransition(() => {
            void (async () => {
                const result = await deleteProjectAction(id);

                setToast({
                    message: result.message,
                    tone: result.status === "success" ? "success" : "error",
                });

                if (result.status === "success") {
                    setOpen(false);
                    window.setTimeout(() => router.refresh(), 1000);
                }
            })();
        });
    };

    return (
        <>
            <button
                type="button"
                onClick={() => setOpen(true)}
                className="inline-flex min-h-9 items-center justify-center border border-lime-600/30 px-3 py-2 font-body text-[10px] uppercase tracking-[0.16em] text-lime-600 transition-colors hover:border-lime-600 hover:bg-lime hover:text-obsidian"
            >
                Delete
            </button>

            {open ? (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/60 p-4"
                    role="presentation"
                    onClick={() => !pending && setOpen(false)}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby={`delete-title-${id}`}
                        className="w-full max-w-md rounded-[24px] border border-line bg-surface p-6 shadow-lg"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <p className="font-body text-[10px] uppercase tracking-[0.22em] text-lime-600">
                            ✦ Confirmation
                        </p>
                        <h2
                            id={`delete-title-${id}`}
                            className="mt-3 font-display text-2xl leading-tight"
                        >
                            Delete project?
                        </h2>
                        <p className="mt-3 font-body text-[13px] leading-relaxed text-muted">
                            <span className="font-body text-hitam">
                                {title}
                            </span>{" "}
                            will be permanently deleted along with its image in Storage.
                        </p>

                        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                            <button
                                type="button"
                                onClick={() => setOpen(false)}
                                disabled={pending}
                                className="inline-flex min-h-10 items-center justify-center border border-line px-4 py-2.5 font-body text-[10px] uppercase tracking-[0.16em] transition-colors hover:border-lime-600 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleDelete}
                                disabled={pending}
                                className="inline-flex min-h-10 items-center justify-center border border-lime bg-lime px-4 py-2.5 font-body text-[10px] uppercase tracking-[0.16em] text-obsidian transition-colors hover:border-hitam hover:bg-hitam disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {pending ? "Deleting..." : "Delete"}
                            </button>
                        </div>
                    </div>
                </div>
            ) : null}

            {toast ? (
                <Toast
                    message={toast.message}
                    tone={toast.tone}
                    onClose={() => setToast(null)}
                />
            ) : null}
        </>
    );
}
