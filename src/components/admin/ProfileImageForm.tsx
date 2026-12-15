"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { updateProfileImageAction } from "@/app/admin/settings-actions";
import Toast from "@/components/admin/Toast";
import { getDisplayProfileImage } from "@/lib/images";
import type { SettingsActionState } from "@/types/project";

interface ProfileImageFormProps {
  imageUrl: string | null;
}

const initialState: SettingsActionState = {
  status: "idle",
  message: "",
  fieldErrors: {},
};

const MAX_IMAGE_SIZE = 2 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
] as const;

export default function ProfileImageForm({ imageUrl }: ProfileImageFormProps) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(
    updateProfileImageAction,
    initialState
  );
  const [dismissedState, setDismissedState] =
    useState<SettingsActionState | null>(null);
  const [preview, setPreview] = useState(getDisplayProfileImage(imageUrl));
  const [hasSelectedFile, setHasSelectedFile] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [objectUrl, setObjectUrl] = useState<string | null>(null);

  const hasCustomPhoto = Boolean(imageUrl && imageUrl.trim().length > 0);
  const showSelectedBadge = hasSelectedFile && state.status !== "success";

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

  useEffect(() => {
    return () => {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [objectUrl]);

  useEffect(() => {
    if (state.status === "success") {
      router.refresh();
    }
  }, [state, router]);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) {
      setError(null);
      setHasSelectedFile(false);
      return;
    }

    if (!(ALLOWED_IMAGE_TYPES as readonly string[]).includes(file.type)) {
      setError("Photo must be in PNG, JPG, or WebP format.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setError("Photo size must be at most 2 MB.");
      event.target.value = "";
      return;
    }

    const url = URL.createObjectURL(file);
    setObjectUrl(url);
    setPreview(url);
    setHasSelectedFile(true);
    setError(null);
  };

  const fieldError = (name: string): string | null =>
    state.fieldErrors[name]?.[0] ?? null;

  const imageError = error ?? fieldError("profile_image");

  return (
    <>
      <form
        action={formAction}
        className="flex flex-col justify-between gap-5 rounded-[12px] border border-cms-line bg-cms-surface p-5 shadow-control sm:flex-row sm:items-center sm:p-6"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-5">
          <div className="relative aspect-[4/5] w-20 shrink-0 overflow-hidden rounded-[12px] border border-cms-line bg-cms-surface-2">
            {preview.startsWith("blob:") ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={preview}
                alt="Profile photo preview"
                className="h-full w-full object-cover object-top"
              />
            ) : (
              <Image
                src={preview}
                alt="Profile photo preview"
                fill
                sizes="80px"
                className="object-cover object-top"
              />
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-[16px] font-semibold text-cms-ink">
                Profile photo
              </h2>
              <span
                className={`rounded-[6px] px-2 py-0.5 text-[11px] font-medium ${
                  showSelectedBadge
                    ? "bg-cms-accent/15 text-cms-accent"
                    : hasCustomPhoto
                      ? "bg-cms-sync/15 text-cms-sync"
                      : "border border-dashed border-cms-line text-cms-muted"
                }`}
              >
                {showSelectedBadge
                  ? "New photo selected"
                  : hasCustomPhoto
                    ? "Uploaded"
                    : "Default photo"}
              </span>
            </div>
            <p className="text-[13px] text-cms-ink-soft">
              Used on the Home and About pages. PNG, JPG, or WebP up to 2 MB.
            </p>
            <input
              className="mt-1 block w-full max-w-md cursor-pointer rounded-[8px] border border-cms-line bg-cms-surface-2 p-1 text-[13px] text-cms-muted file:mr-3 file:cursor-pointer file:rounded-[6px] file:border file:border-cms-line file:bg-cms-surface file:px-3 file:py-1 file:text-[13px] file:font-medium file:text-cms-ink hover:border-cms-accent"
              type="file"
              name="profile_image"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleChange}
            />
            {imageError ? (
              <span className="text-[12px] text-cms-danger">{imageError}</span>
            ) : null}
          </div>
        </div>

        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-10 w-fit shrink-0 cursor-pointer items-center justify-center rounded-[8px] bg-cms-accent px-4 text-[14px] font-medium text-cms-accent-ink transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? "Saving..." : "Save photo"}
        </button>
      </form>

      {activeToast ? (
        <Toast
          message={activeToast.message}
          tone={activeToast.tone}
          onClose={() => setDismissedState(state)}
        />
      ) : null}
    </>
  );
}
