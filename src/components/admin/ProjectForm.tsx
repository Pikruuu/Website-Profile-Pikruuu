"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import {
  createProjectAction,
  updateProjectAction,
} from "@/app/admin/actions";
import Toast, { type ToastTone } from "@/components/admin/Toast";
import {
  CATEGORY_LABELS,
  EVIDENCE_TYPE_LABELS,
  PROJECT_NATURE_LABELS,
  getProjectNature,
  slugify,
  usesTechStack,
} from "@/lib/projects";
import {
  EVIDENCE_TYPE_IDS,
  PROJECT_CATEGORY_IDS,
  PROJECT_NATURE_IDS,
  PUBLICATION_CATEGORY_IDS,
  type ProjectActionState,
  type ProjectEvidence,
  type ProjectNature,
  type ProjectRow,
} from "@/types/project";

interface ProjectFormProps {
  mode: "create" | "edit";
  project?: ProjectRow;
  technologies: string[];
}

const initialState: ProjectActionState = {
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

const fieldClass =
  "w-full rounded-[8px] border border-cms-line bg-cms-surface-2 px-3 py-2 text-[14px] text-cms-ink outline-none transition-colors placeholder:text-cms-muted focus:border-cms-accent focus:bg-cms-surface";
const labelClass = "text-[13px] font-medium text-cms-ink-soft";
const hintClass = "text-[12px] leading-relaxed text-cms-muted";

export default function ProjectForm({
  mode,
  project,
  technologies,
}: ProjectFormProps) {
  const router = useRouter();
  const action = mode === "edit" ? updateProjectAction : createProjectAction;
  const [state, formAction, pending] = useActionState(action, initialState);
  const [title, setTitle] = useState(project?.title ?? "");
  const [slug, setSlug] = useState(project?.slug ?? "");
  const [category, setCategory] = useState(project?.category ?? "web");
  const [projectNature, setProjectNature] = useState<ProjectNature>(
    getProjectNature(project?.project_type)
  );
  const [evidence, setEvidence] = useState<ProjectEvidence[]>(
    project?.evidence ?? []
  );
  const [techStack, setTechStack] = useState<string[]>(
    project?.tech_stack ?? []
  );
  const [technologyInput, setTechnologyInput] = useState("");
  const [technologyError, setTechnologyError] = useState<string | null>(null);
  const [slugEdited, setSlugEdited] = useState(mode === "edit");
  const [preview, setPreview] = useState<string | null>(
    project?.image_url ?? null
  );
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const [previewFailed, setPreviewFailed] = useState(false);
  const [dismissedState, setDismissedState] =
    useState<ProjectActionState | null>(null);

  const displayedSlug = slugEdited ? slug : slugify(title);
  const activeToast: { message: string; tone: ToastTone } | null =
    state.status !== "idle" && state !== dismissedState
      ? {
          message: state.message,
          tone: state.status === "success" ? "success" : "error",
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
    if (state.status !== "success") {
      return;
    }

    router.replace("/admin");
    router.refresh();
  }, [state, router]);

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) {
      setImageError(null);
      return;
    }

    if (!(ALLOWED_IMAGE_TYPES as readonly string[]).includes(file.type)) {
      setImageError("Image must be in PNG, JPG, or WebP format.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setImageError("Image size must be at most 2 MB.");
      event.target.value = "";
      return;
    }

    if (objectUrl) {
      URL.revokeObjectURL(objectUrl);
    }

    const url = URL.createObjectURL(file);
    setObjectUrl(url);
    setPreview(url);
    setPreviewFailed(false);
    setImageError(null);
  };

  const firstFieldError = (name: string): string | null =>
    state.fieldErrors[name]?.[0] ?? null;

  const imageFieldError = imageError ?? firstFieldError("image");

  const addEvidence = () => {
    setEvidence((current) => [
      ...current,
      {
        id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
        label: "",
        type: "documentation",
        url: "",
      },
    ]);
  };

  const updateEvidence = (id: string, updates: Partial<ProjectEvidence>) => {
    setEvidence((current) =>
      current.map((item) => (item.id === id ? { ...item, ...updates } : item))
    );
  };

  const removeEvidence = (id: string) => {
    setEvidence((current) => current.filter((item) => item.id !== id));
  };

  const availableTechnologies = technologies.filter(
    (technology) =>
      !techStack.some(
        (selected) => selected.toLowerCase() === technology.toLowerCase()
      )
  );

  const addTechnology = (value: string) => {
    const technology = value.trim();

    if (!technology) {
      setTechnologyError("Technology name cannot be empty.");
      return;
    }

    if (technology.length > 40) {
      setTechnologyError("Technology name must be at most 40 characters.");
      return;
    }

    if (techStack.length >= 20) {
      setTechnologyError("Maximum of 20 technologies per project.");
      return;
    }

    if (
      techStack.some(
        (item) => item.toLowerCase() === technology.toLowerCase()
      )
    ) {
      setTechnologyError("Technology already added.");
      return;
    }

    setTechStack((current) => [...current, technology]);
    setTechnologyInput("");
    setTechnologyError(null);
  };

  const removeTechnology = (value: string) => {
    setTechStack((current) => current.filter((item) => item !== value));
  };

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
            {mode === "edit" ? "Edit project" : "Add project"}
          </h1>
        </div>
        <p className="max-w-md text-[14px] leading-relaxed text-cms-ink-soft">
          {mode === "edit"
            ? "Update the project details. The old image is automatically replaced if you upload a new one."
            : "Fill in the new project details. The image is optional and can be added later."}
        </p>
      </div>

      <form
        action={formAction}
        className="rounded-[12px] border border-cms-line bg-cms-surface p-5 shadow-control sm:p-7"
      >
        {project ? <input type="hidden" name="id" value={project.id} /> : null}

        <div className="grid gap-5 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5 sm:col-span-2">
            <span className={labelClass}>Title</span>
            <input
              className={fieldClass}
              name="title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              required
              maxLength={140}
              placeholder="Project name"
            />
            {firstFieldError("title") ? (
              <span className="text-[12px] text-cms-danger">
                {firstFieldError("title")}
              </span>
            ) : null}
          </label>

          <label className="flex flex-col gap-1.5 sm:col-span-2">
            <span className={labelClass}>Slug</span>
            <input
              className={fieldClass}
              name="slug"
              value={displayedSlug}
              onChange={(event) => {
                setSlugEdited(true);
                setSlug(event.target.value);
              }}
              maxLength={140}
              placeholder="project-name"
            />
            <span className={hintClass}>
              Generated automatically from the title, but can be edited. Use
              lowercase letters, numbers, and hyphens.
            </span>
            {firstFieldError("slug") ? (
              <span className="text-[12px] text-cms-danger">
                {firstFieldError("slug")}
              </span>
            ) : null}
          </label>

          <label className="flex flex-col gap-1.5">
            <span className={labelClass}>Category</span>
            <select
              className={fieldClass}
              name="category"
              value={category}
              onChange={(event) =>
                setCategory(event.target.value as ProjectRow["category"])
              }
              required
            >
              <optgroup label="Project">
                {PROJECT_CATEGORY_IDS.map((cat) => (
                  <option key={cat} value={cat}>
                    {CATEGORY_LABELS[cat]}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Publications">
                {PUBLICATION_CATEGORY_IDS.map((cat) => (
                  <option key={cat} value={cat}>
                    {CATEGORY_LABELS[cat]}
                  </option>
                ))}
              </optgroup>
            </select>
            {firstFieldError("category") ? (
              <span className="text-[12px] text-cms-danger">
                {firstFieldError("category")}
              </span>
            ) : null}
          </label>

          <label className="flex flex-col gap-1.5">
            <span className={labelClass}>Project Type</span>
            <select
              className={fieldClass}
              name="project_type"
              value={projectNature}
              onChange={(event) =>
                setProjectNature(event.target.value as ProjectNature)
              }
              required
            >
              {PROJECT_NATURE_IDS.map((nature) => (
                <option key={nature} value={nature}>
                  {PROJECT_NATURE_LABELS[nature]}
                </option>
              ))}
            </select>
            <span className={hintClass}>
              Mark as a real project, community service, or dummy/personal
              project.
            </span>
            {firstFieldError("project_type") ? (
              <span className="text-[12px] text-cms-danger">
                {firstFieldError("project_type")}
              </span>
            ) : null}
          </label>

          <label className="flex flex-col gap-1.5">
            <span className={labelClass}>Start Date</span>
            <input
              className={fieldClass}
              type="date"
              name="start_date"
              defaultValue={project?.start_date ?? ""}
              required
            />
            {firstFieldError("start_date") ? (
              <span className="text-[12px] text-cms-danger">
                {firstFieldError("start_date")}
              </span>
            ) : null}
          </label>

          <label className="flex flex-col gap-1.5">
            <span className={labelClass}>End Date</span>
            <input
              className={fieldClass}
              type="date"
              name="end_date"
              defaultValue={project?.end_date ?? ""}
            />
            <span className={hintClass}>
              Leave empty if the project is still ongoing.
            </span>
            {firstFieldError("end_date") ? (
              <span className="text-[12px] text-cms-danger">
                {firstFieldError("end_date")}
              </span>
            ) : null}
          </label>

          <label className="flex items-center gap-3 rounded-[8px] border border-cms-line bg-cms-surface-2 px-3.5 py-3">
            <input
              type="checkbox"
              name="featured"
              defaultChecked={project?.featured ?? false}
              className="h-4 w-4 accent-[var(--cms-accent)]"
            />
            <span>
              <span className="block text-[13px] font-medium text-cms-ink">
                Featured
              </span>
              <span className="block text-[12px] text-cms-muted">
                Mark as a featured project.
              </span>
            </span>
          </label>

          {usesTechStack(category) ? (
            <div className="flex flex-col gap-4 rounded-[8px] border border-cms-line bg-cms-surface-2 p-4 sm:col-span-2">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <span className={labelClass}>Tech stack</span>
                  <p className={`${hintClass} mt-1`}>
                    Type a new technology or pick from ones already used by
                    other projects.
                  </p>
                </div>
                <span className="text-[12px] font-medium text-cms-muted">
                  {techStack.length}/20
                </span>
              </div>

              {techStack.length > 0 ? (
                <ul className="flex flex-wrap gap-2">
                  {techStack.map((technology) => (
                    <li
                      key={technology}
                      className="flex items-center gap-2 rounded-[6px] border border-cms-line bg-cms-surface px-3 py-1"
                    >
                      <span className="text-[13px] font-medium text-cms-ink">
                        {technology}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeTechnology(technology)}
                        aria-label={`Delete ${technology}`}
                        className="flex h-4 w-4 cursor-pointer items-center justify-center text-sm leading-none text-cms-muted transition-colors hover:text-cms-danger"
                      >
                        ×
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="rounded-[8px] border border-dashed border-cms-line px-4 py-4 text-center text-[13px] text-cms-muted">
                  No technologies selected yet.
                </p>
              )}

              <div className="flex flex-col gap-1.5">
                <label htmlFor="technology-input" className={labelClass}>
                  Add technology
                </label>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    id="technology-input"
                    className={`${fieldClass} bg-cms-surface`}
                    value={technologyInput}
                    onChange={(event) => {
                      setTechnologyInput(event.target.value);
                      setTechnologyError(null);
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        addTechnology(technologyInput);
                      }
                    }}
                    maxLength={40}
                    list="technology-suggestions"
                    placeholder="Type a technology, e.g. Next.js"
                    autoComplete="off"
                    disabled={techStack.length >= 20}
                  />
                  <button
                    type="button"
                    onClick={() => addTechnology(technologyInput)}
                    disabled={
                      techStack.length >= 20 ||
                      technologyInput.trim().length === 0
                    }
                    className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center rounded-[8px] border border-cms-line bg-cms-surface px-4 text-[13px] font-medium text-cms-ink transition-colors hover:border-cms-accent disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Add
                  </button>
                </div>
                <datalist id="technology-suggestions">
                  {availableTechnologies.map((technology) => (
                    <option key={technology} value={technology} />
                  ))}
                </datalist>
                {technologyError ? (
                  <span className="text-[12px] text-cms-danger">
                    {technologyError}
                  </span>
                ) : null}
                <p className={hintClass}>
                  New technologies are automatically saved to the project and
                  become suggestions for other projects.
                </p>
              </div>

              <input
                type="hidden"
                name="tech_stack"
                value={techStack.join(", ")}
              />

              {firstFieldError("tech_stack") ? (
                <span className="text-[12px] text-cms-danger">
                  {firstFieldError("tech_stack")}
                </span>
              ) : null}
            </div>
          ) : null}

          <label className="flex flex-col gap-1.5 sm:col-span-2">
            <span className={labelClass}>Description</span>
            <textarea
              className={`${fieldClass} min-h-28 resize-y`}
              name="description"
              defaultValue={project?.description ?? ""}
              required
              maxLength={2000}
              rows={5}
              placeholder="Tell the story of this project briefly."
            />
            {firstFieldError("description") ? (
              <span className="text-[12px] text-cms-danger">
                {firstFieldError("description")}
              </span>
            ) : null}
          </label>

          <label className="flex flex-col gap-1.5 sm:col-span-2">
            <span className={labelClass}>Team / Partner Contribution</span>
            <textarea
              className={`${fieldClass} min-h-24 resize-y`}
              name="team_contribution"
              defaultValue={project?.team_contribution ?? ""}
              maxLength={1000}
              rows={3}
              placeholder="Example: Telkom University community service team — AI research and device integration."
            />
            {firstFieldError("team_contribution") ? (
              <span className="text-[12px] text-cms-danger">
                {firstFieldError("team_contribution")}
              </span>
            ) : null}
          </label>

          <div className="flex flex-col gap-4 rounded-[8px] border border-cms-line p-4 sm:col-span-2">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <span className={labelClass}>Evidence</span>
                <p className={`${hintClass} mt-1 max-w-xl`}>
                  Documentation, certificates, reports, or other supporting
                  links. Add as many as needed.
                </p>
              </div>
              <button
                type="button"
                onClick={addEvidence}
                className="inline-flex h-9 shrink-0 cursor-pointer items-center justify-center rounded-[8px] border border-cms-line bg-cms-surface-2 px-3.5 text-[13px] font-medium text-cms-ink transition-colors hover:border-cms-accent"
              >
                + Add evidence
              </button>
            </div>

            <input
              type="hidden"
              name="evidence"
              value={JSON.stringify(evidence)}
            />

            {evidence.length === 0 ? (
              <p className="rounded-[8px] border border-dashed border-cms-line px-4 py-5 text-center text-[13px] text-cms-muted">
                No evidence yet.
              </p>
            ) : (
              <ul className="flex flex-col gap-3">
                {evidence.map((item, index) => (
                  <li
                    key={item.id}
                    className="rounded-[8px] border border-cms-line bg-cms-surface-2 p-4"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[12px] font-medium text-cms-muted">
                        Evidence {String(index + 1).padStart(2, "0")}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeEvidence(item.id)}
                        className="cursor-pointer text-[12px] font-medium text-cms-danger transition-opacity hover:opacity-80"
                      >
                        Delete
                      </button>
                    </div>

                    <div className="mt-3 grid gap-3 sm:grid-cols-[minmax(0,1fr)_11rem]">
                      <label className="flex flex-col gap-1.5">
                        <span className={labelClass}>Title</span>
                        <input
                          className={`${fieldClass} bg-cms-surface`}
                          value={item.label}
                          onChange={(event) =>
                            updateEvidence(item.id, {
                              label: event.target.value,
                            })
                          }
                          maxLength={120}
                          required
                          placeholder="Certificate, report, documentation..."
                        />
                      </label>
                      <label className="flex flex-col gap-1.5">
                        <span className={labelClass}>Type</span>
                        <select
                          className={`${fieldClass} bg-cms-surface`}
                          value={item.type}
                          onChange={(event) =>
                            updateEvidence(item.id, {
                              type: event.target
                                .value as ProjectEvidence["type"],
                            })
                          }
                        >
                          {EVIDENCE_TYPE_IDS.map((type) => (
                            <option key={type} value={type}>
                              {EVIDENCE_TYPE_LABELS[type]}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>

                    <label className="mt-3 flex flex-col gap-1.5">
                      <span className={labelClass}>URL</span>
                      <input
                        className={`${fieldClass} bg-cms-surface`}
                        type="url"
                        value={item.url}
                        onChange={(event) =>
                          updateEvidence(item.id, { url: event.target.value })
                        }
                        maxLength={500}
                        required
                        placeholder="https://..."
                      />
                    </label>
                  </li>
                ))}
              </ul>
            )}

            {firstFieldError("evidence") ? (
              <span className="text-[12px] text-cms-danger">
                {firstFieldError("evidence")}
              </span>
            ) : null}
          </div>

          <div className="flex flex-col gap-2 sm:col-span-2">
            <div className="flex items-center justify-between gap-2">
              <span className={labelClass}>Image</span>
              <span
                className={`rounded-[6px] px-2 py-0.5 text-[11px] font-medium ${
                  preview && !previewFailed
                    ? "bg-cms-sync/15 text-cms-sync"
                    : previewFailed
                      ? "bg-cms-danger/15 text-cms-danger"
                      : "border border-dashed border-cms-line text-cms-muted"
                }`}
              >
                {preview && !previewFailed
                  ? "Has photo"
                  : previewFailed
                    ? "Photo file missing"
                    : "No photo yet"}
              </span>
            </div>
            <div className="relative aspect-[16/10] max-h-80 w-full overflow-hidden rounded-[8px] border border-cms-line bg-cms-surface-2">
              {preview && !previewFailed ? (
                preview.startsWith("blob:") ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={preview}
                    alt="Project image preview"
                    className="h-full w-full object-cover"
                    onError={() => setPreviewFailed(true)}
                  />
                ) : (
                  <Image
                    src={preview}
                    alt="Project image preview"
                    fill
                    sizes="(max-width: 768px) 100vw, 768px"
                    className="object-cover"
                    onError={() => setPreviewFailed(true)}
                  />
                )
              ) : (
                <div className="flex h-full items-center justify-center px-4 text-center text-[13px] text-cms-muted">
                  {previewFailed
                    ? "Image file not found. Upload a new photo below."
                    : "No image yet"}
                </div>
              )}
            </div>
            <input
              className="block w-full cursor-pointer rounded-[8px] border border-cms-line bg-cms-surface-2 p-1 text-[13px] text-cms-muted file:mr-3 file:cursor-pointer file:rounded-[6px] file:border file:border-cms-line file:bg-cms-surface file:px-3 file:py-1 file:text-[13px] file:font-medium file:text-cms-ink hover:border-cms-accent"
              type="file"
              name="image"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleImageChange}
            />
            <span className={hintClass}>PNG, JPG, or WebP. Maximum 2 MB.</span>
            {imageFieldError ? (
              <span className="text-[12px] text-cms-danger">
                {imageFieldError}
              </span>
            ) : null}
          </div>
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
                : "Add project"}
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
