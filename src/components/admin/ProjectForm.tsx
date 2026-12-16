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
  EVIDENCE_TYPE_LABELS,
  PROJECT_NATURE_LABELS,
  buildCategoryMap,
  getProjectNature,
  slugify,
  usesTechStack,
} from "@/lib/projects";
import {
  EVIDENCE_TYPE_IDS,
  PROJECT_NATURE_IDS,
  type CategoryRow,
  type ProjectActionState,
  type ProjectEvidence,
  type ProjectNature,
  type ProjectRow,
} from "@/types/project";

interface ProjectFormProps {
  mode: "create" | "edit";
  project?: ProjectRow;
  categories: CategoryRow[];
  technologies: string[];
  roles: string[];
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

interface TaxonomyTagSelectorProps {
  id: string;
  name: string;
  label: string;
  description: string;
  placeholder: string;
  emptyLabel: string;
  maxItems: number;
  selected: string[];
  suggestions: string[];
  onChange: (next: string[]) => void;
  serverError: string | null;
}

function TaxonomyTagSelector({
  id,
  name,
  label,
  description,
  placeholder,
  emptyLabel,
  maxItems,
  selected,
  suggestions,
  onChange,
  serverError,
}: TaxonomyTagSelectorProps) {
  const [input, setInput] = useState("");
  const [error, setError] = useState<string | null>(null);

  const available = suggestions.filter(
    (option) =>
      !selected.some((item) => item.toLowerCase() === option.toLowerCase())
  );

  const addItem = (raw: string) => {
    const value = raw.trim();

    if (!value) {
      setError(`${label} item cannot be empty.`);
      return;
    }

    if (value.length > 50) {
      setError(`${label} item must be at most 50 characters.`);
      return;
    }

    if (selected.length >= maxItems) {
      setError(`Maximum of ${maxItems} items.`);
      return;
    }

    if (selected.some((item) => item.toLowerCase() === value.toLowerCase())) {
      setError("Already added.");
      return;
    }

    onChange([...selected, value]);
    setInput("");
    setError(null);
  };

  const removeItem = (value: string) => {
    onChange(selected.filter((item) => item !== value));
  };

  const listId = `${id}-suggestions`;

  return (
    <div className="flex flex-col gap-4 rounded-[8px] border border-cms-line bg-cms-surface-2 p-4 sm:col-span-2">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <span className={labelClass}>{label}</span>
          <p className={`${hintClass} mt-1`}>{description}</p>
        </div>
        <span className="text-[12px] font-medium text-cms-muted">
          {selected.length}/{maxItems}
        </span>
      </div>

      {selected.length > 0 ? (
        <ul className="flex flex-wrap gap-2">
          {selected.map((item) => (
            <li
              key={item}
              className="flex items-center gap-2 rounded-[6px] border border-cms-line bg-cms-surface px-3 py-1"
            >
              <span className="text-[13px] font-medium text-cms-ink">
                {item}
              </span>
              <button
                type="button"
                onClick={() => removeItem(item)}
                aria-label={`Delete ${item}`}
                className="flex h-4 w-4 cursor-pointer items-center justify-center text-sm leading-none text-cms-muted transition-colors hover:text-cms-danger"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-[8px] border border-dashed border-cms-line px-4 py-4 text-center text-[13px] text-cms-muted">
          {emptyLabel}
        </p>
      )}

      {available.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {available.slice(0, 12).map((item) => (
            <button
              key={item}
              type="button"
              disabled={selected.length >= maxItems}
              onClick={() => addItem(item)}
              className="inline-flex h-7 cursor-pointer items-center rounded-[6px] border border-dashed border-cms-line bg-cms-surface/70 px-2.5 text-[12px] font-medium text-cms-ink-soft transition-colors hover:border-cms-accent hover:text-cms-ink disabled:cursor-not-allowed disabled:opacity-40"
            >
              + {item}
            </button>
          ))}
        </div>
      ) : null}

      <div className="flex flex-col gap-1.5">
        <label htmlFor={id} className={labelClass}>
          Add {label.toLowerCase()}
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            id={id}
            className={`${fieldClass} bg-cms-surface`}
            value={input}
            onChange={(event) => {
              setInput(event.target.value);
              setError(null);
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                addItem(input);
              }
            }}
            maxLength={50}
            list={listId}
            placeholder={placeholder}
            autoComplete="off"
            disabled={selected.length >= maxItems}
          />
          <button
            type="button"
            onClick={() => addItem(input)}
            disabled={selected.length >= maxItems || input.trim().length === 0}
            className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center rounded-[8px] border border-cms-line bg-cms-surface px-4 text-[13px] font-medium text-cms-ink transition-colors hover:border-cms-accent disabled:cursor-not-allowed disabled:opacity-40"
          >
            Add
          </button>
        </div>
        <datalist id={listId}>
          {available.map((item) => (
            <option key={item} value={item} />
          ))}
        </datalist>
        {error ? (
          <span className="text-[12px] text-cms-danger">{error}</span>
        ) : null}
      </div>

      <input type="hidden" name={name} value={selected.join(", ")} />

      {serverError ? (
        <span className="text-[12px] text-cms-danger">{serverError}</span>
      ) : null}
    </div>
  );
}

export default function ProjectForm({
  mode,
  project,
  categories,
  technologies,
  roles: availableRoles,
}: ProjectFormProps) {
  const router = useRouter();
  const action = mode === "edit" ? updateProjectAction : createProjectAction;
  const [state, formAction, pending] = useActionState(action, initialState);
  const categoryMap = buildCategoryMap(categories);
  const projectCategories = categories.filter((c) => c.kind === "project");
  const publicationCategories = categories.filter(
    (c) => c.kind === "publication"
  );
  const [title, setTitle] = useState(project?.title ?? "");
  const [slug, setSlug] = useState(project?.slug ?? "");
  const [category, setCategory] = useState(
    project?.category ?? categories[0]?.slug ?? "web"
  );
  const [projectNature, setProjectNature] = useState<ProjectNature>(
    getProjectNature(project?.project_type)
  );
  const [evidence, setEvidence] = useState<ProjectEvidence[]>(
    project?.evidence ?? []
  );
  const [techStack, setTechStack] = useState<string[]>(
    project?.tech_stack ?? []
  );
  const [selectedRoles, setSelectedRoles] = useState<string[]>(
    project?.roles ?? []
  );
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
                {projectCategories.map((cat) => (
                  <option key={cat.slug} value={cat.slug}>
                    {cat.label}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Publications">
                {publicationCategories.map((cat) => (
                  <option key={cat.slug} value={cat.slug}>
                    {cat.label}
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

          <label className="flex flex-col gap-1.5">
            <span className={labelClass}>Live / External URL (optional)</span>
            <input
              className={fieldClass}
              type="url"
              name="demo_url"
              defaultValue={project?.demo_url ?? ""}
              maxLength={500}
              placeholder="https://..."
            />
            {firstFieldError("demo_url") ? (
              <span className="text-[12px] text-cms-danger">
                {firstFieldError("demo_url")}
              </span>
            ) : null}
          </label>

          <label className="flex flex-col gap-1.5">
            <span className={labelClass}>GitHub / Repository URL (optional)</span>
            <input
              className={fieldClass}
              type="url"
              name="repo_url"
              defaultValue={project?.repo_url ?? ""}
              maxLength={500}
              placeholder="https://github.com/..."
            />
            {firstFieldError("repo_url") ? (
              <span className="text-[12px] text-cms-danger">
                {firstFieldError("repo_url")}
              </span>
            ) : null}
          </label>

          <TaxonomyTagSelector
            id="role-input"
            name="roles"
            label="Roles"
            description="Pick or type your role(s) in this project or publication. Shown on About role breakdown."
            placeholder="Type a role, e.g. AI Engineer"
            emptyLabel="No roles selected yet."
            maxItems={10}
            selected={selectedRoles}
            suggestions={availableRoles}
            onChange={setSelectedRoles}
            serverError={firstFieldError("roles")}
          />

          {usesTechStack(category, categoryMap) ? (
            <TaxonomyTagSelector
              id="technology-input"
              name="tech_stack"
              label="Tech stack"
              description="Type a new technology or pick from ones stored in Supabase."
              placeholder="Type a technology, e.g. Next.js"
              emptyLabel="No technologies selected yet."
              maxItems={20}
              selected={techStack}
              suggestions={technologies}
              onChange={setTechStack}
              serverError={firstFieldError("tech_stack")}
            />
          ) : null}

          <label className="flex flex-col gap-1.5 sm:col-span-2">
            <span className={labelClass}>Card summary (Description)</span>
            <textarea
              className={`${fieldClass} min-h-24 resize-y`}
              name="description"
              defaultValue={project?.description ?? ""}
              required
              maxLength={2000}
              rows={4}
              placeholder="Short summary shown on project cards and previews."
            />
            {firstFieldError("description") ? (
              <span className="text-[12px] text-cms-danger">
                {firstFieldError("description")}
              </span>
            ) : null}
          </label>

          <label className="flex flex-col gap-1.5 sm:col-span-2">
            <span className={labelClass}>README (Markdown, optional)</span>
            <textarea
              className={`${fieldClass} min-h-36 resize-y font-mono text-[13px]`}
              name="readme_md"
              defaultValue={project?.readme_md ?? ""}
              maxLength={50000}
              rows={7}
              placeholder="# Overview&#10;Write full architecture notes, highlights, or markdown README here..."
            />
            <span className={hintClass}>
              Supports Markdown headings, lists, bold/italic, inline code, links,
              and code blocks on the project detail page.
            </span>
            {firstFieldError("readme_md") ? (
              <span className="text-[12px] text-cms-danger">
                {firstFieldError("readme_md")}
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
                          placeholder="Evidence title"
                        />
                      </label>

                      <label className="flex flex-col gap-1.5">
                        <span className={labelClass}>Type</span>
                        <select
                          className={`${fieldClass} bg-cms-surface`}
                          value={item.type}
                          onChange={(event) =>
                            updateEvidence(item.id, {
                              type: event.target.value as ProjectEvidence["type"],
                            })
                          }
                        >
                          {EVIDENCE_TYPE_IDS.map((typeId) => (
                            <option key={typeId} value={typeId}>
                              {EVIDENCE_TYPE_LABELS[typeId]}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>

                    <label className="mt-3 flex flex-col gap-1.5">
                      <span className={labelClass}>Link</span>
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
