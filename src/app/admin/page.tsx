import Link from "next/link";
import AboutForm from "@/components/admin/AboutForm";
import AchievementsList from "@/components/admin/AchievementsList";
import CategoriesManager from "@/components/admin/CategoriesManager";
import DeleteProjectButton from "@/components/admin/DeleteProjectButton";
import ProfileImageForm from "@/components/admin/ProfileImageForm";
import ProjectThumb from "@/components/admin/ProjectThumb";
import RolesManager from "@/components/admin/RolesManager";
import TechStackManager from "@/components/admin/TechStackManager";
import { ArrowRightIcon } from "@/components/WayfarerPrimitives";
import { getAboutContent } from "@/lib/about";
import { getAdminAchievements } from "@/lib/data/achievements";
import { getAdminProjects } from "@/lib/data/projects";
import {
  getAdminCategoriesList,
  getAdminRolesList,
  getAdminSiteSettings,
  getAdminTechStackList,
} from "@/lib/data/settings";
import {
  buildCategoryMap,
  computePortfolioStats,
  getCategoryLabel,
} from "@/lib/projects";

export const dynamic = "force-dynamic";

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

function formatDate(value: string): string {
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? "—" : dateFormatter.format(d);
}

export default async function AdminPage() {
  const [
    { projects, error },
    settingsResult,
    achievementsResult,
    techStackRows,
    roleRows,
    categoryRows,
  ] = await Promise.all([
    getAdminProjects(),
    getAdminSiteSettings(),
    getAdminAchievements(),
    getAdminTechStackList(),
    getAdminRolesList(),
    getAdminCategoriesList(),
  ]);
  const categoryMap = buildCategoryMap(categoryRows);
  const stats = computePortfolioStats(projects, categoryMap);
  const achievements = achievementsResult.achievements.length;
  const aboutContent = getAboutContent(settingsResult.settings);
  const latestUpdated =
    projects.length > 0 ? formatDate(projects[0].updated_at) : "—";
  const projectsWithPhoto = projects.filter((p) => Boolean(p.image_url)).length;

  const summary = [
    {
      label: "Total items",
      value: String(projects.length),
      detail: "Published on site",
      accent: true,
    },
    {
      label: "Projects",
      value: String(stats.projects),
      detail: "Web & IoT works",
      accent: false,
    },
    {
      label: "Publications",
      value: String(stats.publications),
      detail: "Article & copyright",
      accent: false,
    },
    {
      label: "Achievements",
      value: String(achievements),
      detail: "Awards recorded",
      accent: false,
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Workspace Header */}
      <header className="flex flex-col gap-4 pb-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[13px] font-medium text-cms-muted">
            Portfolio CMS
          </p>
          <h1 className="mt-1 font-display text-[32px] font-normal leading-[1.15] tracking-[-0.02em] text-cms-ink">
            Projects and profile
          </h1>
          <p className="mt-1.5 text-[14px] text-cms-ink-soft">
            Manage public projects, publications, and profile details synced
            with Supabase
          </p>
        </div>

        <Link
          href="/admin/new"
          className="inline-flex h-10 w-fit shrink-0 items-center justify-center gap-2 rounded-[8px] bg-cms-btn px-4 text-[14px] font-medium text-cms-btn-ink transition-opacity hover:opacity-90"
        >
          <span>Add project</span>
          <ArrowRightIcon size={15} />
        </Link>
      </header>

      {error || settingsResult.error || achievementsResult.error ? (
        <p
          role="alert"
          className="rounded-[8px] border border-cms-danger/40 bg-cms-danger/10 px-4 py-3 text-[13px] text-cms-danger"
        >
          {error ?? settingsResult.error ?? achievementsResult.error}
        </p>
      ) : null}

      {/* CmsStats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {summary.map((item) => (
          <div
            key={item.label}
            className="flex flex-col gap-2 rounded-[12px] border border-cms-line bg-cms-surface p-5 shadow-control"
          >
            <p className="text-[13px] font-medium text-cms-muted">
              {item.label}
            </p>
            <p
              className={`font-display text-[34px] font-normal leading-none tracking-[-0.02em] tabular-nums ${
                item.accent ? "text-cms-accent" : "text-cms-ink"
              }`}
            >
              {item.value}
            </p>
            <p className="text-[13px] text-cms-ink-soft">{item.detail}</p>
          </div>
        ))}
      </div>

      {/* CmsPhotoCard */}
      <ProfileImageForm
        imageUrl={settingsResult.settings.photo_url ?? null}
      />

      {/* CmsEditAboutCard */}
      <AboutForm initial={aboutContent} />

      {/* CmsTechStackCard */}
      <TechStackManager techStack={techStackRows} />

      {/* CmsRolesCard */}
      <RolesManager roles={roleRows} />

      {/* CmsCategoriesCard */}
      <CategoriesManager categories={categoryRows} />

      {/* CmsProjectTable */}
      <section className="overflow-hidden rounded-[12px] border border-cms-line bg-cms-surface shadow-control">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cms-line bg-cms-surface-2 px-5 py-3 sm:px-6">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-[15px] font-semibold text-cms-ink">
              Project and publication list ({projects.length})
            </h2>
            <span className="rounded-[6px] border border-cms-line bg-cms-surface px-3 py-0.5 text-[12px] font-medium tabular-nums text-cms-ink-soft">
              {projectsWithPhoto}/{projects.length} with photo
            </span>
          </div>
          <span className="text-[13px] text-cms-muted">
            Updated {latestUpdated}
          </span>
        </div>

        {projects.length === 0 ? (
          <div className="flex flex-col items-center gap-4 px-6 py-12 text-center">
            <p className="max-w-md text-[14px] text-cms-muted">
              No projects yet. Add your first project to display it on the
              public pages.
            </p>
            <Link
              href="/admin/new"
              className="inline-flex h-10 items-center justify-center rounded-[8px] bg-cms-btn px-5 text-[14px] font-medium text-cms-btn-ink transition-opacity hover:opacity-90"
            >
              Add project
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-cms-line">
            {projects.map((project) => (
              <li
                key={project.id}
                className="flex flex-col justify-between gap-4 px-5 py-4 sm:flex-row sm:items-center sm:px-6"
              >
                <div className="flex min-w-0 flex-1 items-center gap-4">
                  <div className="relative aspect-[16/10] w-24 shrink-0 overflow-hidden rounded-[8px] border border-cms-line bg-cms-surface-2 sm:w-28">
                    <ProjectThumb
                      src={project.image_url}
                      alt={project.title}
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate text-[15px] font-semibold text-cms-ink">
                        {project.title}
                      </h3>
                      <span
                        className={`shrink-0 rounded-[6px] px-2 py-0.5 text-[11px] font-medium ${
                          project.image_url
                            ? "bg-cms-sync/15 text-cms-sync"
                            : "border border-dashed border-cms-line text-cms-muted"
                        }`}
                      >
                        {project.image_url ? "Has photo" : "No photo"}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-[13px] text-cms-ink-soft">
                      {project.description}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center justify-between gap-4 sm:gap-6">
                  <div className="flex flex-col sm:w-40">
                    <span className="text-[13px] font-medium text-cms-ink">
                      {getCategoryLabel(project.category, categoryMap)}
                    </span>
                    <span className="text-[12px] text-cms-muted">
                      {formatDate(project.updated_at)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      href={`/admin/${project.id}/edit`}
                      className="inline-flex h-8 items-center justify-center rounded-[8px] border border-cms-line bg-cms-surface-2 px-3 text-[13px] font-medium text-cms-ink transition-colors hover:border-cms-accent"
                    >
                      Edit
                    </Link>
                    <DeleteProjectButton
                      id={project.id}
                      title={project.title}
                    />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* CmsAchievements */}
      <AchievementsList achievements={achievementsResult.achievements} />
    </div>
  );
}
