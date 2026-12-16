import Image from "next/image";
import Link from "next/link";
import Tombol from "@/components/Tombol";
import { KartuTipeCol } from "@/components/Kartu";
import SumProject from "@/components/SumProject";
import {
  HeroMountains,
  SectionHead,
  UnderlinedLink,
} from "@/components/WayfarerPrimitives";
import { getAboutContent } from "@/lib/about";
import { getPortfolioData } from "@/lib/data/projects";
import { getRolesList, getSiteSettings } from "@/lib/data/settings";
import { getDisplayProfileImage } from "@/lib/images";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [{ selected, stats }, settings, roleRows] = await Promise.all([
    getPortfolioData(),
    getSiteSettings(),
    getRolesList(),
  ]);
  const about = getAboutContent(settings);
  const profileImage = getDisplayProfileImage(settings.photo_url);

  return (
    <main className="flex flex-1 flex-col">
      {/* Full-Viewport First Fold: HeroStoryStage + CapabilitiesStrip */}
      <div className="flex min-h-dvh flex-col">
        <section
          className="relative flex flex-1 flex-col justify-center overflow-hidden pb-14 pt-28 sm:pb-16 sm:pt-32"
          style={{
            background:
              "linear-gradient(180deg, var(--hero-from) 0%, var(--hero-mid) 50%, var(--hero-to) 100%)",
          }}
        >
          <HeroMountains />

          <div className="relative z-10 mx-auto grid w-full max-w-[84rem] grid-cols-1 items-center gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:gap-12 lg:px-12">
            {/* HeroLeft */}
            <div className="flex min-w-0 animate-masuk-mulus flex-col gap-5 lg:col-span-7">
              <p className="text-[13px] font-medium text-terra-lit">
                {about.location}, Indonesia &nbsp;•&nbsp; Portfolio 2026
              </p>

              <h1 className="max-w-[14ch] font-display text-[clamp(2.5rem,4.4vw,3.85rem)] font-normal leading-[1.07] tracking-[-0.025em] text-cream-ink">
                AI, IoT, and web systems built in {about.location}
              </h1>

              <p className="max-w-[520px] text-[15px] leading-[1.6] text-cream-soft sm:text-[16px]">
                {about.name} — IT student at Telkom University building computer
                vision wearables, embedded prototypes, and web platforms.
              </p>

              <div className="mt-2 flex flex-wrap items-center gap-6">
                <Tombol text="View work" link="/project" variant="cream" />
                <UnderlinedLink href="/cv" tone="light">
                  Download CV
                </UnderlinedLink>
              </div>
            </div>

            {/* Right Stage: Profile Portrait */}
            <div className="flex animate-masuk-mulus justify-center lg:col-span-5 lg:justify-end">
              {/* Profile Portrait Card */}
              <div className="flex w-full max-w-[300px] flex-col justify-between gap-3 rounded-[16px] border border-line-dark bg-card-stone/95 p-4 text-cream-ink backdrop-blur-sm sm:max-w-[320px]">
                <div className="flex items-center justify-between gap-2 text-[12px] font-medium">
                  <span className="text-cream-muted">Portrait</span>
                  <span className="text-terra-lit">
                    {about.currentSemester}
                  </span>
                </div>

                <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[8px] bg-card-stone-chip">
                  <Image
                    src={profileImage}
                    alt={`Photo of ${about.name}`}
                    fill
                    sizes="(max-width: 640px) 300px, 320px"
                    className="object-cover object-top"
                    priority
                  />
                </div>

                <div className="flex items-center justify-between gap-2 text-[12px] font-medium">
                  <span className="truncate text-cream-soft">
                    {about.nickname}
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1.5 text-cream-muted">
                    <span className="h-1.5 w-1.5 rounded-full bg-status-ok" />
                    {about.location}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* RolesStrip anchored cleanly at the bottom of the first viewport */}
        {roleRows.length > 0 ? (
          <div className="border-y border-line bg-canvas">
            <div className="mx-auto flex w-full max-w-[84rem] flex-wrap items-center justify-between gap-x-8 gap-y-2 px-5 py-4 sm:px-8 lg:px-12">
              {roleRows.map((role) => (
                <span
                  key={role.id}
                  className="text-[14px] font-medium text-ink-soft"
                >
                  {role.name}
                </span>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      {/* Sec_AtAGlance (00 Overview) */}
      <section
        className="bg-canvas py-16 sm:py-20"
        aria-label="Portfolio summary"
      >
        <div className="mx-auto flex w-full max-w-[84rem] flex-col gap-8 px-5 sm:px-8 lg:px-12">
          <SectionHead title="Portfolio at a glance" />

          <SumProject stats={stats} />
        </div>
      </section>

      {/* Sec_SelectedWork (01 Selected work) */}
      <section
        className="border-t border-line bg-canvas py-16 sm:py-20"
        aria-labelledby="selected-projects"
      >
        <div className="mx-auto flex w-full max-w-[84rem] flex-col gap-8 px-5 sm:px-8 lg:px-12">
          <SectionHead
            titleId="selected-projects"
            title="Selected projects & publications"
            action={
              <UnderlinedLink href="/project">
                View all projects
              </UnderlinedLink>
            }
          />

          {selected.length > 0 ? (
            <ul className="flex flex-col gap-5">
              {selected.map((item, index) => (
                <KartuTipeCol
                  key={`${item.category}-${item.id}`}
                  photo={item.photo}
                  nomor={String(index + 1)}
                  title={item.title}
                  href={item.href}
                  deskripsi={item.deskripsi}
                  marker={item.marker}
                  category={item.category}
                  categoryLabel={item.categoryLabel}
                  isPublication={item.kind === "publication"}
                  techStack={item.techStack}
                  periodLabel={item.periodLabel}
                  statusLabel={item.statusLabel}
                  evidenceCount={item.evidenceCount}
                />
              ))}
            </ul>
          ) : (
            <div className="rounded-[12px] border border-dashed border-line bg-surface px-6 py-12 text-center">
              <p className="text-[14px] text-muted">
                No projects have been published yet.
              </p>
              <Link
                href="/project"
                className="mt-3 inline-block text-[14px] font-medium text-accent underline underline-offset-4"
              >
                Explore archive
              </Link>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
