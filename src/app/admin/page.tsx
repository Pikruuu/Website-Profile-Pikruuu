import Image from "next/image";
import Link from "next/link";
import AboutForm from "@/components/admin/AboutForm";
import AchievementsList from "@/components/admin/AchievementsList";
import DeleteProjectButton from "@/components/admin/DeleteProjectButton";
import ProfileImageForm from "@/components/admin/ProfileImageForm";
import { getAboutContent } from "@/lib/about";
import { getAdminAchievements } from "@/lib/data/achievements";
import { getAdminProjects } from "@/lib/data/projects";
import { getAdminSiteSettings } from "@/lib/data/settings";
import {
    computePortfolioStats,
    getCategoryLabel,
    getProjectMarker,
} from "@/lib/projects";

export const dynamic = "force-dynamic";

const dateFormatter = new Intl.DateTimeFormat("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
});

function formatDate(value: string): string {
    return dateFormatter.format(new Date(value));
}

function formatDateOnly(value: string | null): string | null {
    return value
        ? dateFormatter.format(new Date(`${value}T00:00:00`))
        : null;
}

function formatPeriod(start: string | null, end: string | null): string {
    const startLabel = formatDateOnly(start);
    const endLabel = formatDateOnly(end);

    if (!startLabel && !endLabel) {
        return "Date not set";
    }

    if (startLabel && !endLabel) {
        return `${startLabel} — Present`;
    }

    if (!startLabel && endLabel) {
        return `Completed ${endLabel}`;
    }

    return `${startLabel} — ${endLabel}`;
}

export default async function AdminPage() {
    const [{ projects, error }, settingsResult, achievementsResult] =
        await Promise.all([
            getAdminProjects(),
            getAdminSiteSettings(),
            getAdminAchievements(),
        ]);
    const stats = computePortfolioStats(projects);
    const achievements = achievementsResult.achievements.length;
    const aboutContent = getAboutContent(settingsResult.settings);

    const summary = [
        {
            label: "Total",
            value: String(projects.length),
            detail: "Projects & publications",
        },
        {
            label: "Projects",
            value: String(stats.projects),
            detail: "Works",
        },
        {
            label: "Publications",
            value: String(stats.publications),
            detail: "Publications",
        },
        {
            label: "Achievements",
            value: String(achievements),
            detail: "Accomplishments",
        },
    ];

    return (
        <div className="flex flex-col gap-10">
            <header className="flex flex-col gap-4 border-b border-line pb-7 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted">
                        <span className="mr-2 text-lime-600">✦</span>
                        Portfolio CMS
                    </p>
                    <h1 className="mt-3 text-3xl font-bold uppercase tracking-tight sm:text-4xl">
                        Projects<span className="text-lime-600">.</span>
                    </h1>
                    <p className="mt-3 max-w-xl text-[13px] leading-relaxed text-muted sm:text-sm">
                        Manage the projects and publications shown on the public
                        pages. Changes are validated and saved to Supabase
                        immediately.
                    </p>
                </div>
            </header>

            {error || settingsResult.error || achievementsResult.error ? (
                <p
                    role="alert"
                    className="rounded-[16px] border border-error/40 bg-error/10 px-4 py-3 text-xs leading-relaxed text-error"
                >
                    {error ??
                        settingsResult.error ??
                        achievementsResult.error}
                </p>
            ) : null}

            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {summary.map((item, index) => (
                    <div
                        key={item.label}
                        className={`rounded-[24px] border p-5 shadow-sm sm:p-6 ${
                            index === 0
                                ? "border-lime bg-lime text-obsidian shadow-md"
                                : "border-line bg-surface"
                        }`}
                    >
                        <p
                            className={`text-[10px] font-bold uppercase tracking-[0.16em] ${
                                index === 0 ? "text-obsidian/70" : "text-muted"
                            }`}
                        >
                            {item.label}
                        </p>
                        <p className="mt-4 text-3xl font-bold leading-none tracking-tight sm:text-4xl">
                            {item.value}
                        </p>
                        <p
                            className={`mt-2 text-[11px] ${
                                index === 0 ? "text-obsidian/70" : "text-muted"
                            }`}
                        >
                            {item.detail}
                        </p>
                    </div>
                ))}
            </div>

            <section className="flex flex-col gap-5">
                <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted">
                            <span className="mr-2 text-lime-600">✦</span>
                            Profile
                        </p>
                        <h2 className="mt-2 text-2xl font-bold tracking-tight">
                            Profile Photo
                        </h2>
                    </div>
                    <p className="max-w-md text-[12px] leading-relaxed text-muted">
                        A single photo is used for the Home and About pages.
                    </p>
                </div>
                <ProfileImageForm
                    imageUrl={settingsResult.settings.profile_image_url ?? null}
                />
            </section>

            <section className="flex flex-col gap-5">
                <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted">
                            <span className="mr-2 text-lime-600">✦</span>
                            About
                        </p>
                        <h2 className="mt-2 text-2xl font-bold tracking-tight">
                            Edit About
                        </h2>
                    </div>
                    <p className="max-w-md text-[12px] leading-relaxed text-muted">
                        Edit the main information shown on the About page.
                    </p>
                </div>
                <AboutForm initial={aboutContent} />
            </section>

            <section className="flex flex-col gap-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-2xl font-bold tracking-tight">
                        Project List
                    </h2>
                    <div className="flex flex-wrap items-center gap-3">
                        <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted">
                            {projects.length} item
                        </span>
                        <Link
                            href="/admin/new"
                            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-lime px-5 py-2.5 text-[12px] font-bold text-obsidian shadow-sm transition-colors hover:bg-lime-600"
                        >
                            Add Project <span aria-hidden="true">→</span>
                        </Link>
                    </div>
                </div>

                {projects.length === 0 ? (
                    <div className="flex flex-col items-center gap-4 rounded-[24px] border border-dashed border-line px-6 py-14 text-center">
                        <p className="max-w-md text-[13px] leading-relaxed text-muted">
                            No projects yet. Add your first project to display
                            it on the public pages.
                        </p>
                        <Link
                            href="/admin/new"
                            className="inline-flex min-h-11 items-center justify-center rounded-full bg-obsidian px-6 py-3 text-[12px] font-semibold text-white transition-colors hover:bg-lime hover:text-obsidian"
                        >
                            Add Project
                        </Link>
                    </div>
                ) : (
                    <ul className="grid grid-cols-1 gap-3">
                        {projects.map((project) => (
                            <li
                                key={project.id}
                                className="flex min-w-0 flex-col gap-4 rounded-[24px] border border-line bg-surface p-4 shadow-sm sm:flex-row sm:items-center lg:p-5"
                            >
                                <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-[14px] bg-surface-2 sm:w-40">
                                    {project.image_url ? (
                                        <Image
                                            src={project.image_url}
                                            alt={project.title}
                                            width={320}
                                            height={200}
                                            sizes="(max-width: 640px) 100vw, 160px"
                                            className="h-full w-full object-cover"
                                        />
                                    ) : null}
                                </div>

                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="rounded-full bg-surface-2 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-muted">
                                            {getCategoryLabel(project.category)}
                                        </span>
                                        {getProjectMarker(project.project_type) ? (
                                            <span className="rounded-full bg-lime/20 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-lime-600">
                                                {getProjectMarker(project.project_type)}
                                            </span>
                                        ) : null}
                                        {project.featured ? (
                                            <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-lime-600">
                                                ✦ Featured
                                            </span>
                                        ) : null}
                                        <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-muted">
                                            {formatPeriod(
                                                project.start_date,
                                                project.end_date
                                            )}
                                        </span>
                                    </div>
                                    <h3 className="mt-2 text-lg font-bold leading-snug [overflow-wrap:anywhere]">
                                        {project.title}
                                    </h3>
                                    <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-muted">
                                        {project.description}
                                    </p>
                                    {project.team_contribution ? (
                                        <p className="mt-1 line-clamp-1 text-[11px] leading-relaxed text-muted">
                                            <span className="font-semibold text-ink">
                                                Team/partner:
                                            </span>{" "}
                                            {project.team_contribution}
                                        </p>
                                    ) : null}
                                    <p className="mt-2 text-[9px] font-bold uppercase tracking-[0.14em] text-muted">
                                        Updated {formatDate(project.updated_at)}
                                    </p>
                                </div>

                                <div className="flex items-center gap-2">
                                    <Link
                                        href={`/admin/${project.id}/edit`}
                                        className="inline-flex min-h-10 items-center justify-center rounded-full border border-line bg-surface-2 px-5 py-2 text-[11px] font-semibold transition-colors hover:border-lime-600 hover:text-ink"
                                    >
                                        Edit
                                    </Link>
                                    <DeleteProjectButton
                                        id={project.id}
                                        title={project.title}
                                    />
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </section>

            <section className="flex flex-col gap-5">
                <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted">
                            <span className="mr-2 text-lime-600">✦</span>
                            Achievements
                        </p>
                        <h2 className="mt-2 text-2xl font-bold tracking-tight">
                            Achievements
                        </h2>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                        <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted">
                            {achievementsResult.achievements.length} item
                        </span>
                        <Link
                            href="/admin/achievements/new"
                            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-obsidian px-5 py-2.5 text-[12px] font-semibold text-white shadow-sm transition-colors hover:bg-lime hover:text-obsidian"
                        >
                            Add Achievement <span aria-hidden="true">→</span>
                        </Link>
                    </div>
                </div>
                <AchievementsList
                    achievements={achievementsResult.achievements}
                />
            </section>
        </div>
    );
}
