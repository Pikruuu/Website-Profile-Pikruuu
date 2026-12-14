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
        className="inline-flex h-8 cursor-pointer items-center justify-center rounded-[8px] border border-cms-line bg-cms-surface px-3 text-[13px] font-medium text-cms-danger transition-colors hover:border-cms-danger"
      >
        Delete
      </button>

      {open ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
          role="presentation"
          onClick={() => !pending && setOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={`delete-title-${id}`}
            className="w-full max-w-md rounded-[12px] border border-cms-line bg-cms-surface p-6 shadow-wayfarer"
            onClick={(event) => event.stopPropagation()}
          >
            <p className="text-[12px] font-medium text-cms-accent">
              Confirmation
            </p>
            <h2
              id={`delete-title-${id}`}
              className="mt-2 font-display text-2xl font-normal leading-tight text-cms-ink"
            >
              Delete project?
            </h2>
            <p className="mt-3 text-[14px] leading-relaxed text-cms-ink-soft">
              <span className="font-semibold text-cms-ink">{title}</span> will
              be permanently deleted along with its image in Storage.
            </p>

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setOpen(false)}
                disabled={pending}
                className="inline-flex h-9 cursor-pointer items-center justify-center rounded-[8px] border border-cms-line bg-cms-surface-2 px-4 text-[13px] font-medium text-cms-ink transition-colors hover:border-cms-accent disabled:cursor-not-allowed disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={pending}
                className="inline-flex h-9 cursor-pointer items-center justify-center rounded-[8px] bg-cms-danger px-4 text-[13px] font-medium text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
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
