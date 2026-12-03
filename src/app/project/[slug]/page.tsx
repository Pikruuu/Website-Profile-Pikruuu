import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublicProjectBySlug } from "@/lib/data/projects";
import {
    EVIDENCE_TYPE_LABELS,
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
    const project = await getPublicProjectBySlug(slug);

    if (!project) {
        notFound();
    }

    const isPublication = getProjectKind(project.category) === "publication";
    const showTechStack = usesTechStack(project.category);
    const kindLabel = isPublication ? "Publication" : "Project";
    const categoryLabel = getCategoryLabel(project.category);
    const projectMarker = getProjectMarker(project.project_type);
    const evidenceItems = (project.evidence ?? []).map((item) => ({
        id: item.id,
        label: item.label,
        note: EVIDENCE_TYPE_LABELS[item.type] ?? "Evidence",
        url: item.url,
    }));

    return (
        <main className="flex flex-1 flex-col">
            <section className="relative overflow-hidden border-b border-line">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-grid opacity-50 [mask-image:linear-gradient(to_bottom,black,transparent_85%)] [-webkit-mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
                />

                <div className="relative z-10 mx-auto w-full max-w-[88rem] px-5 pt-10 sm:px-8 lg:px-12 lg:pt-14">
                    <Link
                        href="/project"
                        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-obsidian px-5 py-3 text-[12px] font-semibold text-white shadow-sm transition-colors hover:bg-lime hover:text-obsidian"
                    >
                        <span aria-hidden="true">←</span>
                        Projects &amp; Publications
                    </Link>

                    <div className="mt-10 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
                        <div className="min-w-0 pb-10 lg:pb-14">
                            <div className="flex flex-wrap items-center gap-3 text-[10px] font-bold uppercase tracking-[0.18em] text-muted">
                                <span className="text-lime-600">✦</span>
                                <span>{kindLabel}</span>
                                <span
                                    aria-hidden="true"
                                    className="h-1 w-1 rounded-full bg-lime-600"
                                />
                                <span>{categoryLabel}</span>
                                {projectMarker ? (
                                    <>
                                        <span
                                            aria-hidden="true"
                                            className="h-1 w-1 rounded-full bg-lime-600"
                                        />
                                        <span className="rounded-full bg-lime/20 px-2.5 py-1 text-lime-600">
                                            {projectMarker}
                                        </span>
                                    </>
                                ) : null}
                            </div>

                            <h1 className="mt-5 text-[clamp(2.2rem,5vw,4rem)] font-bold leading-[1.02] tracking-[-0.04em] [overflow-wrap:anywhere]">
                                {project.title}
                                <span className="text-lime-600">.</span>
                            </h1>

                            <dl className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
                                <div className="rounded-[20px] border border-line bg-surface p-4 shadow-sm">
                                    <dt className="text-[9px] font-bold uppercase tracking-[0.16em] text-muted">
                                        Category
                                    </dt>
                                    <dd className="mt-2 text-sm font-bold leading-snug">
                                        {categoryLabel}
                                    </dd>
                                </div>
                                <div className="rounded-[20px] border border-line bg-surface p-4 shadow-sm">
                                    <dt className="text-[9px] font-bold uppercase tracking-[0.16em] text-muted">
                                        Period
                                    </dt>
                                    <dd className="mt-2 text-sm font-bold leading-snug">
                                        {formatPeriod(
                                            project.start_date,
                                            project.end_date
                                        )}
                                    </dd>
                                </div>
                                <div className="col-span-2 rounded-[20px] border border-line bg-surface p-4 shadow-sm sm:col-span-1">
                                    <dt className="text-[9px] font-bold uppercase tracking-[0.16em] text-muted">
                                        Status
                                    </dt>
                                    <dd className="mt-2 text-sm font-bold leading-snug">
                                        {project.end_date
                                            ? "Completed"
                                            : "Ongoing"}
                                    </dd>
                                </div>
                            </dl>

                            {showTechStack ? (
                                <div className="mt-3 rounded-[20px] border border-line bg-surface p-4 shadow-sm">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-muted">
                                            Tech stack
                                        </p>
                                        <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-muted">
                                            {project.tech_stack.length} item
                                        </span>
                                    </div>

                                    {project.tech_stack.length > 0 ? (
                                        <ul className="mt-4 flex flex-wrap gap-2">
                                            {project.tech_stack.map(
                                                (technology, index) => (
                                                    <li
                                                        key={technology}
                                                        style={{
                                                            animationDelay: `${index * 70}ms`,
                                                        }}
                                                        className="animate-masuk-mulus cursor-default rounded-full bg-surface-2 px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[0.1em] transition-colors duration-300 hover:bg-lime hover:text-obsidian sm:text-[11px]"
                                                    >
                                                        {technology}
                                                    </li>
                                                )
                                            )}
                                        </ul>
                                    ) : (
                                        <p className="mt-3 text-[12px] leading-relaxed text-muted">
                                            No technologies have been listed.
                                        </p>
                                    )}
                                </div>
                            ) : null}
                        </div>

                        <figure className="min-w-0 pb-10 lg:pb-14">
                            <div className="relative overflow-hidden rounded-[28px] border border-line bg-surface-2 shadow-md">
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
                                    <div className="aspect-[4/3] w-full" />
                                )}
                                <span className="absolute left-4 top-4 rounded-full bg-lime px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-obsidian shadow-sm">
                                    {projectMarker ??
                                        (project.featured
                                            ? "✦ Featured"
                                            : kindLabel)}
                                </span>
                            </div>
                            <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                                <span className="[overflow-wrap:anywhere]">
                                    /{project.slug}
                                </span>
                                <span>
                                    {formatPeriod(
                                        project.start_date,
                                        project.end_date
                                    )}
                                </span>
                            </figcaption>
                        </figure>
                    </div>
                </div>
            </section>

            <section
                aria-labelledby="project-about"
                className="mx-auto w-full max-w-[88rem] px-5 py-14 sm:px-8 lg:px-12"
            >
                <div className="max-w-3xl">
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted">
                        <span className="mr-2 text-lime-600">✦</span>
                        Detail
                    </p>
                    <h2
                        id="project-about"
                        className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl"
                    >
                        About this {isPublication ? "publication" : "project"}
                    </h2>
                    <p className="mt-5 whitespace-pre-line text-[14px] leading-relaxed text-muted sm:text-base">
                        {project.description}
                    </p>
                </div>
            </section>

            {project.team_contribution ? (
                <section
                    aria-labelledby="project-contribution"
                    className="border-t border-line"
                >
                    <div className="mx-auto w-full max-w-[88rem] px-5 py-14 sm:px-8 lg:px-12">
                        <div className="max-w-3xl">
                            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted">
                                <span className="mr-2 text-lime-600">✦</span>
                                Contribution
                            </p>
                            <h2
                                id="project-contribution"
                                className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl"
                            >
                                Team / Partner
                            </h2>
                            <p className="mt-5 whitespace-pre-line text-[14px] leading-relaxed text-muted sm:text-base">
                                {project.team_contribution}
                            </p>
                        </div>
                    </div>
                </section>
            ) : null}

            <section
                aria-labelledby="project-evidence"
                className="border-t border-line"
            >
                <div className="mx-auto w-full max-w-[88rem] px-5 py-14 sm:px-8 lg:px-12">
                    <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted">
                            <span className="mr-2 text-lime-600">✦</span>
                            Attachments
                        </p>
                        <h2
                            id="project-evidence"
                            className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl"
                        >
                            Evidence
                        </h2>
                        <p className="mt-3 max-w-xl text-[13px] leading-relaxed text-muted sm:text-sm">
                            Documentation, certificates, reports, and other
                            supporting links.
                        </p>
                    </div>

                    {evidenceItems.length > 0 ? (
                        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                            {evidenceItems.map((item) => (
                                <li key={item.id}>
                                    <a
                                        href={item.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="group flex items-center justify-between gap-4 rounded-[20px] border border-line bg-surface px-5 py-4 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-lime-600 hover:shadow-md"
                                    >
                                        <span className="min-w-0">
                                            <span className="block text-[9px] font-bold uppercase tracking-[0.16em] text-muted">
                                                {item.note}
                                            </span>
                                            <span className="mt-1 block text-sm font-bold leading-snug sm:text-base">
                                                {item.label}
                                            </span>
                                        </span>
                                        <span
                                            aria-hidden="true"
                                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface-2 text-sm transition-colors duration-300 group-hover:bg-lime group-hover:text-obsidian"
                                        >
                                            ↗
                                        </span>
                                    </a>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="mt-6 rounded-[20px] border border-dashed border-line px-5 py-8 text-[13px] leading-relaxed text-muted">
                            No evidence has been added for this{" "}
                            {isPublication ? "publication" : "project"} yet.
                        </p>
                    )}
                </div>
            </section>
        </main>
    );
}
