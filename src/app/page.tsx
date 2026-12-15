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
import { getSiteSettings } from "@/lib/data/settings";
import { getDisplayProfileImage } from "@/lib/images";
import { getCategoryLabel } from "@/lib/projects";

export const dynamic = "force-dynamic";

const DEFAULT_CAPABILITIES = [
  "Computer vision",
  "IoT & robotics",
  "Next.js & Vue",
  "TensorFlow",
  "Supabase",
  "Python",
];

const FALLBACK_TECH = ["Python", "TensorFlow", "Computer Vision", "Raspberry Pi"];

export default async function Home() {
  const [{ selected, featuredProject, stats, technologies }, settings] =
    await Promise.all([getPortfolioData(), getSiteSettings()]);
  const about = getAboutContent(settings);
  const profileImage = getDisplayProfileImage(settings.profile_image_url);

  const capabilities =
    technologies.length >= 4
      ? technologies.slice(0, 6)
      : DEFAULT_CAPABILITIES;

  const previewTitle = featuredProject?.title ?? "VoxSight AI";
  const previewDescription =
    featuredProject?.deskripsi ??
    "Real-time scene narration wearable designed to assist visually impaired learners.";
  const previewTags =
    featuredProject?.techStack && featuredProject.techStack.length > 0
      ? featuredProject.techStack.slice(0, 4)
      : FALLBACK_TECH;
  const previewHref = featuredProject?.href ?? "/project";
  const previewCategory = featuredProject
    ? getCategoryLabel(featuredProject.category)
    : "IoT & Robotics";
  const previewFoot = featuredProject?.periodLabel
    ? `${about.location}, ID • ${featuredProject.periodLabel}`
    : "Surabaya, Indonesia • 2026";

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

          <div className="relative z-10 mx-auto grid w-full max-w-[84rem] grid-cols-1 items-center gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:gap-10 lg:px-12">
            {/* HeroLeft */}
            <div className="flex min-w-0 animate-masuk-mulus flex-col gap-5 lg:col-span-6">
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

            {/* Right Stage: Profile Portrait + Featured Project Card */}
            <div className="grid animate-masuk-mulus grid-cols-1 items-stretch gap-4 sm:grid-cols-[215px_1fr] lg:col-span-6">
              {/* Profile Portrait Card */}
              <div className="flex flex-col justify-between gap-3 rounded-[16px] border border-line-dark bg-card-stone/95 p-3.5 text-cream-ink backdrop-blur-sm">
                <div className="flex items-center justify-between gap-2 text-[12px] font-medium">
                  <span className="text-cream-muted">Portrait</span>
                  <span className="text-terra-lit">01</span>
                </div>

                <div className="relative mx-auto aspect-[3/4] w-full max-w-[200px] overflow-hidden rounded-[10px] bg-card-stone-chip sm:max-w-none">
                  <Image
                    src={profileImage}
                    alt={`Photo of ${about.name}`}
                    fill
                    sizes="(max-width: 640px) 200px, 215px"
                    className="object-cover object-top"
                    priority
                  />
                </div>

                <div className="flex items-center justify-between gap-2 text-[12px] font-medium">
                  <span className="truncate text-cream-soft">
                    {about.nickname}
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1.5 text-cream-muted">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#4CC38A]" />
                    {about.location}
                  </span>
                </div>
              </div>

              {/* Featured Project Preview Card */}
              <div className="flex flex-col justify-between rounded-[16px] border border-line-dark bg-card-stone/95 p-5 text-cream-ink backdrop-blur-sm">
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-3 text-[12px]">
                    <span className="font-medium text-terra-lit">
                      Featured project
                    </span>
                    <span className="shrink-0 text-cream-muted">
                      {previewCategory}
                    </span>
                  </div>

                  <div className="h-px w-full bg-line-dark" />

                  <h2 className="font-display text-[22px] font-normal leading-[1.22] tracking-[-0.015em] text-cream-ink">
                    {previewTitle}
                  </h2>

                  <p className="line-clamp-3 text-[14px] leading-[1.55] text-cream-soft">
                    {previewDescription}
                  </p>

                  <div className="mt-1 grid grid-cols-2 gap-2">
                    {previewTags.map((tag, idx) => (
                      <div
                        key={`${tag}-${idx}`}
                        className="rounded-[8px] border border-line-dark bg-card-stone-chip px-3 py-2"
                      >
                        <p className="text-[11px] font-medium text-cream-muted">
                          {String(idx + 1).padStart(2, "0")}
                        </p>
                        <p className="mt-0.5 truncate text-[13px] font-medium text-cream-ink">
                          {tag}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line-dark pt-3.5">
                  <span className="text-[12px] text-cream-soft">
                    {previewFoot}
                  </span>
                  <UnderlinedLink href={previewHref} tone="light">
                    Case study
                  </UnderlinedLink>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CapabilitiesStrip anchored cleanly at the bottom of the first viewport */}
        <div className="border-y border-line bg-canvas">
          <div className="mx-auto flex w-full max-w-[84rem] flex-wrap items-center justify-between gap-x-8 gap-y-2.5 px-5 py-3.5 sm:px-8 lg:px-12">
            {capabilities.map((item) => (
              <span
                key={item}
                className="text-[14px] font-medium text-ink-soft"
              >
                {item}
              </span>
            ))}
          </div>
        </div>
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
                  techStack={item.techStack}
                  periodLabel={item.periodLabel}
                  statusLabel={item.statusLabel}
                  featured={item.featured}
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
