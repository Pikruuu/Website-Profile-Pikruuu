import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import MarkdownContent from "@/components/MarkdownContent";
import { GridHairlines } from "@/components/WayfarerPrimitives";
import { getPublicProjectBySlug } from "@/lib/data/projects";
import { getCategoriesList } from "@/lib/data/settings";
import {
  EVIDENCE_TYPE_LABELS,
  buildCategoryMap,
  getCategoryLabel,
  getProjectKind,
  getProjectMarker,
  usesTechStack,
} from "@/lib/projects";

export const dynamic = "force-dynamic";

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  day: "2-digit",
  month: "long",
  year: "numeric",
});

function formatDateOnly(value: string | null): string | null {
  if (!value) {
    return null;
  }

  const date = new Date(`${value}T00:00:00`);

  return Number.isNaN(date.getTime()) ? value : dateFormatter.format(date);
}

function formatPeriod(start: string | null, end: string | null): string {
  const startLabel = formatDateOnly(start);
  const endLabel = formatDateOnly(end);

  if (!startLabel && !endLabel) {
    return "Not specified";
  }

  if (startLabel && !endLabel) {
    return `${startLabel} — Present`;
  }

  if (!startLabel && endLabel) {
    return `Completed ${endLabel}`;
  }

  return `${startLabel} — ${endLabel}`;
}

interface ProjectDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProjectDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getPublicProjectBySlug(slug);

  if (!project) {
    return {
      title: "Project not found — M. Fikri Al Fathoni",
    };
  }

  return {
    title: `${project.title} — M. Fikri Al Fathoni`,
    description: project.description.slice(0, 160),
    openGraph: {
      title: project.title,
      description: project.description.slice(0, 160),
      type: "article",
      images: project.image_url ? [project.image_url] : undefined,
    },
  };
}

export default async function ProjectDetailPage({
  params,
}: ProjectDetailPageProps) {
  const { slug } = await params;
  const [project, categories] = await Promise.all([
    getPublicProjectBySlug(slug),
    getCategoriesList(),
  ]);

  if (!project) {
    notFound();
  }

  const categoryMap = buildCategoryMap(categories);
  const isPublication =
    getProjectKind(project.category, categoryMap) === "publication";
  const showTechStack = usesTechStack(project.category, categoryMap);
  const kindLabel = isPublication ? "Publication" : "Project";
  const categoryLabel = getCategoryLabel(project.category, categoryMap);
  const projectMarker = getProjectMarker(project.project_type);
  const evidenceItems = (project.evidence ?? []).map((item) => ({
    id: item.id,
    label: item.label,
    note: EVIDENCE_TYPE_LABELS[item.type] ?? "Evidence",
    url: item.url,
  }));

  return (
    <main className="flex flex-1 flex-col bg-canvas">
      <section className="relative overflow-hidden border-b border-line py-10 sm:py-14">
        <GridHairlines />

        <div className="relative z-10 mx-auto w-full max-w-[84rem] px-5 sm:px-8 lg:px-12">
          <Link
            href="/project"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-ink px-5 text-[14px] font-medium text-canvas transition-opacity duration-200 hover:opacity-90"
          >
            <span aria-hidden="true">←</span>
            <span>Projects &amp; Publications</span>
          </Link>

          <div className="mt-10 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-3 text-[13px] font-medium text-ink-soft">
                <span className="font-semibold text-accent">{kindLabel}</span>
                <span aria-hidden="true" className="text-muted">
                  •
                </span>
                <span>{categoryLabel}</span>
                {projectMarker ? (
                  <>
                    <span aria-hidden="true" className="text-muted">
                      •
                    </span>
                    <span className="rounded-[8px] border border-line bg-surface px-2.5 py-0.5 text-[12px] text-accent">
                      {projectMarker}
                    </span>
                  </>
                ) : null}
              </div>

              <h1 className="mt-4 font-display text-[clamp(2.25rem,4.5vw,3.75rem)] font-normal leading-[1.07] tracking-[-0.025em] text-ink [overflow-wrap:anywhere]">
                {project.title}
              </h1>

              <dl className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div className="rounded-[12px] border border-line bg-surface p-4 shadow-control">
                  <dt className="text-[12px] font-medium text-muted">
                    Category
                  </dt>
                  <dd className="mt-1.5 text-[15px] font-medium text-ink">
                    {categoryLabel}
                  </dd>
                </div>
                <div className="rounded-[12px] border border-line bg-surface p-4 shadow-control">
                  <dt className="text-[12px] font-medium text-muted">Period</dt>
                  <dd className="mt-1.5 text-[15px] font-medium text-ink">
                    {formatPeriod(project.start_date, project.end_date)}
                  </dd>
                </div>
                <div className="col-span-2 rounded-[12px] border border-line bg-surface p-4 shadow-control sm:col-span-1">
                  <dt className="text-[12px] font-medium text-muted">Status</dt>
                  <dd className="mt-1.5 text-[15px] font-medium text-ink">
                    {project.end_date ? "Completed" : "Ongoing"}
                  </dd>
                </div>
              </dl>

              {showTechStack ? (
                <div className="mt-4 rounded-[12px] border border-line bg-surface p-5 shadow-control">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[12px] font-medium text-muted">
                      Tech stack
                    </p>
                    <span className="text-[12px] font-medium text-muted">
                      {project.tech_stack.length} items
                    </span>
                  </div>

                  {project.tech_stack.length > 0 ? (
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {project.tech_stack.map((technology) => (
                        <li
                          key={technology}
                          className="inline-flex h-8 items-center rounded-[8px] border border-line bg-surface-2 px-3 text-[13px] font-medium text-ink"
                        >
                          {technology}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-3 text-[13px] leading-relaxed text-muted">
                      No technologies have been listed.
                    </p>
                  )}
                </div>
              ) : null}

              {project.roles.length > 0 ? (
                <div className="mt-4 rounded-[12px] border border-line bg-surface p-5 shadow-control">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[12px] font-medium text-muted">
                      {project.roles.length === 1 ? "Role" : "Roles"}
                    </p>
                  </div>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {project.roles.map((role) => (
                      <li
                        key={role}
                        className="inline-flex h-8 items-center rounded-[8px] border border-line bg-surface-2 px-3 text-[13px] font-medium text-ink"
                      >
                        {role}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {project.demo_url || project.repo_url ? (
                <div className="mt-5 flex flex-wrap gap-3">
                  {project.demo_url ? (
                    <a
                      href={project.demo_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-10 items-center gap-2 rounded-full bg-accent px-5 text-[14px] font-medium text-cream-ink transition-opacity hover:opacity-90"
                    >
                      <span>Visit link</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                  ) : null}
                  {project.repo_url ? (
                    <a
                      href={project.repo_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-10 items-center gap-2 rounded-full border border-line bg-surface px-5 text-[14px] font-medium text-ink transition-colors hover:border-accent"
                    >
                      <span>GitHub repo</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                  ) : null}
                </div>
              ) : null}
            </div>

            <figure className="min-w-0">
              <div className="relative overflow-hidden rounded-[16px] border border-line bg-surface-2 shadow-wayfarer">
                {project.image_url ? (
                  <Image
                    src={project.image_url}
                    alt={project.title}
                    width={1200}
                    height={900}
                    sizes="(max-width: 1024px) 100vw, 45vw"
                    className="aspect-[4/3] w-full object-cover"
                    priority
                  />
                ) : (
                  <div className="flex aspect-[4/3] w-full items-center justify-center bg-card-stone text-cream-soft">
                    <span className="font-display text-2xl">{project.title}</span>
                  </div>
                )}
                <span className="absolute left-4 top-4 rounded-full bg-night/85 px-3 py-1 text-[12px] font-medium text-cream-ink backdrop-blur-sm">
                  {projectMarker ?? kindLabel}
                </span>
              </div>
              <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[13px] text-muted">
                <span className="[overflow-wrap:anywhere]">
                  /{project.slug}
                </span>
                <span>
                  {formatPeriod(project.start_date, project.end_date)}
                </span>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="project-about"
        className="relative overflow-hidden py-12 sm:py-16"
      >
        <GridHairlines />
        <div className="relative z-10 mx-auto w-full max-w-[84rem] px-5 sm:px-8 lg:px-12">
          <div className="max-w-3xl">
            <h2
              id="project-about"
              className="font-display text-[clamp(1.75rem,3vw,2.5rem)] font-normal leading-tight tracking-[-0.02em] text-ink"
            >
              About this {isPublication ? "publication" : "project"}
            </h2>
            <p className="mt-5 whitespace-pre-line text-[15px] leading-[1.65] text-ink-soft sm:text-[16px]">
              {project.description}
            </p>
            {project.readme_md ? (
              <div className="mt-8 border-t border-line pt-8">
                <MarkdownContent content={project.readme_md} />
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {project.team_contribution ? (
        <section
          aria-labelledby="project-contribution"
          className="relative overflow-hidden border-t border-line py-12 sm:py-16"
        >
          <GridHairlines />
          <div className="relative z-10 mx-auto w-full max-w-[84rem] px-5 sm:px-8 lg:px-12">
            <div className="max-w-3xl">
              <h2
                id="project-contribution"
                className="font-display text-[clamp(1.75rem,3vw,2.5rem)] font-normal leading-tight tracking-[-0.02em] text-ink"
              >
                Team / Partner
              </h2>
              <p className="mt-5 whitespace-pre-line text-[15px] leading-[1.65] text-ink-soft sm:text-[16px]">
                {project.team_contribution}
              </p>
            </div>
          </div>
        </section>
      ) : null}

      <section
        aria-labelledby="project-evidence"
        className="relative overflow-hidden border-t border-line py-12 sm:py-16"
      >
        <GridHairlines />
        <div className="relative z-10 mx-auto w-full max-w-[84rem] px-5 sm:px-8 lg:px-12">
          <div>
            <h2
              id="project-evidence"
              className="font-display text-[clamp(1.75rem,3vw,2.5rem)] font-normal leading-tight tracking-[-0.02em] text-ink"
            >
              Evidence
            </h2>
            <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-ink-soft">
              Documentation, certificates, reports, and other supporting links.
            </p>
          </div>

          {evidenceItems.length > 0 ? (
            <ul className="mt-6 grid gap-4 sm:grid-cols-2">
              {evidenceItems.map((item) => (
                <li key={item.id}>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between gap-4 rounded-[12px] border border-line bg-surface px-5 py-4 shadow-control transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-accent"
                  >
                    <span className="min-w-0">
                      <span className="block text-[12px] font-medium text-accent">
                        {item.note}
                      </span>
                      <span className="mt-1 block text-[15px] font-medium leading-snug text-ink">
                        {item.label}
                      </span>
                    </span>
                    <span
                      aria-hidden="true"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line bg-surface-2 text-sm text-ink transition-colors duration-200 group-hover:border-ink group-hover:bg-ink group-hover:text-canvas"
                    >
                      ↗
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-6 rounded-[12px] border border-dashed border-line bg-surface px-5 py-8 text-[14px] leading-relaxed text-muted">
              No evidence has been added for this{" "}
              {isPublication ? "publication" : "project"} yet.
            </p>
          )}
        </div>
      </section>
    </main>
  );
}
