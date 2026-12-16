"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { updateAboutAction } from "@/app/admin/settings-actions";
import Toast from "@/components/admin/Toast";
import type { AboutContent } from "@/lib/about";
import type { SettingsActionState } from "@/types/project";

const initialState: SettingsActionState = {
  status: "idle",
  message: "",
  fieldErrors: {},
};

const fieldClass =
  "w-full rounded-[8px] border border-cms-line bg-cms-surface-2 px-3 py-2 text-[14px] text-cms-ink outline-none transition-colors placeholder:text-cms-muted focus:border-cms-accent focus:bg-cms-surface";
const labelClass = "text-[13px] font-medium text-cms-ink-soft";

type AboutField = keyof AboutContent;

export default function AboutForm({ initial }: { initial: AboutContent }) {
  const router = useRouter();
  const [form, setForm] = useState(initial);
  const [state, formAction, pending] = useActionState(
    updateAboutAction,
    initialState
  );
  const [dismissedState, setDismissedState] =
    useState<SettingsActionState | null>(null);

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
    if (state.status === "success") {
      router.refresh();
    }
  }, [state, router]);

  const update = (field: AboutField, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const fieldError = (name: string): string | null =>
    state.fieldErrors[name]?.[0] ?? null;

  return (
    <>
      <form
        action={formAction}
        className="rounded-[12px] border border-cms-line bg-cms-surface p-5 shadow-control sm:p-6"
      >
        <h2 className="text-[18px] font-semibold text-cms-ink">
          Profile &amp; about details
        </h2>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5">
            <span className={labelClass}>Full name</span>
            <input
              className={fieldClass}
              name="name"
              value={form.name}
              onChange={(event) => update("name", event.target.value)}
              maxLength={120}
              required
            />
            {fieldError("name") ? (
              <span className="text-[12px] text-cms-danger">
                {fieldError("name")}
              </span>
            ) : null}
          </label>

          <label className="flex flex-col gap-1.5">
            <span className={labelClass}>Nickname</span>
            <input
              className={fieldClass}
              name="nickname"
              value={form.nickname}
              onChange={(event) => update("nickname", event.target.value)}
              maxLength={80}
              required
            />
            {fieldError("nickname") ? (
              <span className="text-[12px] text-cms-danger">
                {fieldError("nickname")}
              </span>
            ) : null}
          </label>

          <label className="flex flex-col gap-1.5">
            <span className={labelClass}>Education</span>
            <input
              className={fieldClass}
              name="education"
              value={form.education}
              onChange={(event) => update("education", event.target.value)}
              maxLength={200}
              required
            />
            {fieldError("education") ? (
              <span className="text-[12px] text-cms-danger">
                {fieldError("education")}
              </span>
            ) : null}
          </label>

          <label className="flex flex-col gap-1.5">
            <span className={labelClass}>Location</span>
            <input
              className={fieldClass}
              name="location"
              value={form.location}
              onChange={(event) => update("location", event.target.value)}
              maxLength={120}
              required
            />
            {fieldError("location") ? (
              <span className="text-[12px] text-cms-danger">
                {fieldError("location")}
              </span>
            ) : null}
          </label>

          <label className="flex flex-col gap-1.5">
            <span className={labelClass}>Email</span>
            <input
              className={fieldClass}
              type="email"
              name="email"
              value={form.email}
              onChange={(event) => update("email", event.target.value)}
              maxLength={160}
              required
            />
            {fieldError("email") ? (
              <span className="text-[12px] text-cms-danger">
                {fieldError("email")}
              </span>
            ) : null}
          </label>

          <label className="flex flex-col gap-1.5">
            <span className={labelClass}>Semester / Academic badge</span>
            <input
              className={fieldClass}
              name="current_semester"
              value={form.currentSemester}
              onChange={(event) =>
                update("currentSemester", event.target.value)
              }
              maxLength={80}
              placeholder="5th Semester • B.IT"
            />
            {fieldError("current_semester") ? (
              <span className="text-[12px] text-cms-danger">
                {fieldError("current_semester")}
              </span>
            ) : null}
          </label>

          <label className="flex flex-col gap-1.5 sm:col-span-2">
            <span className={labelClass}>Availability note</span>
            <input
              className={fieldClass}
              name="availability_label"
              value={form.availabilityLabel}
              onChange={(event) =>
                update("availabilityLabel", event.target.value)
              }
              maxLength={120}
              placeholder="Open to research & engineering roles"
            />
            {fieldError("availability_label") ? (
              <span className="text-[12px] text-cms-danger">
                {fieldError("availability_label")}
              </span>
            ) : null}
          </label>

          <label className="flex flex-col gap-1.5 sm:col-span-2">
            <span className={labelClass}>Summary</span>
            <textarea
              className={`${fieldClass} min-h-20 resize-y`}
              name="summary"
              value={form.summary}
              onChange={(event) => update("summary", event.target.value)}
              maxLength={1500}
              rows={3}
              required
            />
            {fieldError("summary") ? (
              <span className="text-[12px] text-cms-danger">
                {fieldError("summary")}
              </span>
            ) : null}
          </label>

          <label className="flex flex-col gap-1.5">
            <span className={labelClass}>Website URL</span>
            <input
              className={fieldClass}
              type="url"
              name="website_url"
              value={form.websiteUrl}
              onChange={(event) => update("websiteUrl", event.target.value)}
              maxLength={500}
              placeholder="https://..."
            />
            {fieldError("website_url") ? (
              <span className="text-[12px] text-cms-danger">
                {fieldError("website_url")}
              </span>
            ) : null}
          </label>

          <label className="flex flex-col gap-1.5">
            <span className={labelClass}>GitHub URL</span>
            <input
              className={fieldClass}
              type="url"
              name="github_url"
              value={form.githubUrl}
              onChange={(event) => update("githubUrl", event.target.value)}
              maxLength={500}
              placeholder="https://github.com/..."
            />
            {fieldError("github_url") ? (
              <span className="text-[12px] text-cms-danger">
                {fieldError("github_url")}
              </span>
            ) : null}
          </label>

          <label className="flex flex-col gap-1.5 sm:col-span-2">
            <span className={labelClass}>LinkedIn URL</span>
            <input
              className={fieldClass}
              type="url"
              name="linkedin_url"
              value={form.linkedinUrl}
              onChange={(event) => update("linkedinUrl", event.target.value)}
              maxLength={500}
              placeholder="https://linkedin.com/in/..."
            />
            {fieldError("linkedin_url") ? (
              <span className="text-[12px] text-cms-danger">
                {fieldError("linkedin_url")}
              </span>
            ) : null}
          </label>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="submit"
            disabled={pending}
            className="inline-flex h-10 cursor-pointer items-center justify-center rounded-[8px] bg-cms-btn px-4 text-[14px] font-medium text-cms-btn-ink transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {pending ? "Saving..." : "Save changes"}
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
    </>
  );
}
