import Image from "next/image";
import SumProject from "@/components/SumProject";
import ToolkitBoard from "@/components/ToolkitBoard";
import Tombol from "@/components/Tombol";
import {
  SectionHead,
  UnderlinedLink,
} from "@/components/WayfarerPrimitives";
import { getAboutContent } from "@/lib/about";
import { getAchievements } from "@/lib/data/achievements";
import { getPortfolioData } from "@/lib/data/projects";
import { getSiteSettings } from "@/lib/data/settings";
import { getDisplayProfileImage } from "@/lib/images";
import type { AchievementRow } from "@/types/project";

export const dynamic = "force-dynamic";

function extractAchievementYear(achievement: AchievementRow): string {
  if (achievement.achieved_at) {
    const parsed = new Date(`${achievement.achieved_at}T00:00:00`);
    if (!Number.isNaN(parsed.getTime())) {
      return String(parsed.getFullYear());
    }
  }
  const titleYear = achievement.title.match(/\b(20\d{2})\b/)?.[1];
  if (titleYear) return titleYear;
  const createdYear = new Date(achievement.created_at).getFullYear();
  return Number.isFinite(createdYear) ? String(createdYear) : "2025";
}

function AchievementCard({ achievement }: { achievement: AchievementRow }) {
  const displayYear = extractAchievementYear(achievement);

  return (
    <li className="flex flex-col justify-between gap-5 rounded-[16px] border border-line bg-surface p-6 shadow-control sm:p-7">
      <div className="flex flex-col gap-3">
        <p className="text-[13px] font-medium text-accent">
          Award &nbsp;•&nbsp; {displayYear}
        </p>

        <h3 className="font-display text-[24px] font-normal leading-[1.2] tracking-[-0.015em] text-ink sm:text-[26px] [overflow-wrap:anywhere]">
          {achievement.title}
        </h3>

        {achievement.description ? (
          <p className="text-[15px] leading-[1.6] text-ink-soft">
            {achievement.description}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-4">
        <div className="h-px w-full bg-line" />

        {achievement.members.length > 0 ? (
          <div className="flex flex-col gap-1.5">
            <p className="text-[12px] font-medium text-muted">Team members</p>
            <p className="text-[14px] leading-[1.55] text-ink">
              {achievement.members.join("  •  ")}
            </p>
          </div>
        ) : null}

        {achievement.certificate_url ? (
          <UnderlinedLink href={achievement.certificate_url} external>
            View certificate
          </UnderlinedLink>
        ) : null}
      </div>
    </li>
  );
}

export default async function About() {
  const [settings, achievements, portfolio] = await Promise.all([
    getSiteSettings(),
    getAchievements(),
    getPortfolioData(),
  ]);
  const about = getAboutContent(settings);
  const { technologyUsage, roleUsage, stats } = portfolio;
  const aboutImage = getDisplayProfileImage(settings.photo_url);

  const details = [
    { label: "Full name", value: about.name },
    { label: "Education", value: about.education },
    { label: "Location", value: `${about.location}, Indonesia` },
    { label: "Email", value: about.email, href: `mailto:${about.email}` },
  ] as const;

  return (
    <main className="flex flex-1 flex-col bg-canvas">
      {/* 01 About Intro */}
      <section className="py-12 sm:py-16">
        <div className="mx-auto flex w-full max-w-[84rem] flex-col gap-8 px-5 sm:px-8 lg:px-12">
          <SectionHead titleAs="h1" title={about.name} />

          <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-[340px_1fr]">
            {/* Balanced AboutPortrait Card */}
            <div className="flex flex-col justify-between gap-4 rounded-[16px] border border-line bg-surface p-5 shadow-control">
              <div className="flex items-center justify-between text-[12px] font-medium">
                <span className="text-muted">Profile</span>
                <span className="text-accent">{about.location}, ID</span>
              </div>

              <div className="relative mx-auto aspect-[4/5] w-full max-w-[300px] overflow-hidden rounded-[12px] bg-surface-2 lg:max-w-none">
                <Image
                  src={aboutImage}
                  alt={`Photo of ${about.name}`}
                  fill
                  sizes="(max-width: 1024px) 300px, 340px"
                  className="object-cover object-top"
                  priority
                />
              </div>

              <div className="flex flex-col gap-1 border-t border-line pt-3">
                <div className="flex items-center justify-between text-[13px] font-medium">
                  <span className="text-ink">{about.currentSemester}</span>
                  <span className="inline-flex items-center gap-1.5 text-accent">
                    <span className="h-1.5 w-1.5 rounded-full bg-status-ok" />
                    Available
                  </span>
                </div>
                <p className="text-[12px] text-muted">
                  {about.availabilityLabel}
                </p>
              </div>
            </div>

            {/* Balanced AboutBioCard matching Portrait height */}
            <div className="flex flex-col justify-between gap-6 rounded-[16px] border border-line bg-surface p-6 shadow-control sm:p-8">
              <div className="flex flex-col gap-4">
                <p className="text-[13px] font-medium text-accent">
                  Personal profile
                </p>
                <p className="text-[15px] leading-[1.7] text-ink sm:text-[16px]">
                  {about.summary}
                </p>
              </div>

              <dl className="flex flex-col border-t border-line">
                {details.map((detail) => (
                  <div
                    key={detail.label}
                    className="grid grid-cols-1 gap-1 border-b border-line py-3 sm:grid-cols-[130px_1fr] sm:items-center sm:gap-6"
                  >
                    <dt className="text-[13px] font-medium text-muted">
                      {detail.label}
                    </dt>
                    <dd className="text-[15px] font-medium text-ink [overflow-wrap:anywhere]">
                      {"href" in detail && detail.href ? (
                        <a
                          href={detail.href}
                          className="underline decoration-line-strong underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
                        >
                          {detail.value}
                        </a>
                      ) : (
                        detail.value
                      )}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="flex flex-wrap items-center gap-5 pt-1">
                <Tombol text="View projects" link="/project" variant="dark" />
                <UnderlinedLink href="/cv">Download CV</UnderlinedLink>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 02 Portfolio Summary */}
      <section
        className="border-t border-line py-14 sm:py-16"
        aria-label="Portfolio summary"
      >
        <div className="mx-auto flex w-full max-w-[84rem] flex-col gap-8 px-5 sm:px-8 lg:px-12">
          <SectionHead title="Projects & publications" />

          <SumProject stats={stats} />
        </div>
      </section>

      {/* 03 Roles Breakdown */}
      <section className="border-t border-line py-14 sm:py-16">
        <div className="mx-auto flex w-full max-w-[84rem] flex-col gap-8 px-5 sm:px-8 lg:px-12">
          <SectionHead title="Roles & contributions" />

          {roleUsage.length > 0 ? (
            <ToolkitBoard items={roleUsage} kind="role" />
          ) : (
            <p className="rounded-[12px] border border-dashed border-line bg-surface px-6 py-12 text-center text-[14px] text-muted">
              No roles have been assigned to projects yet.
            </p>
          )}
        </div>
      </section>

      {/* 04 Toolkit Board */}
      <section className="border-t border-line py-14 sm:py-16">
        <div className="mx-auto flex w-full max-w-[84rem] flex-col gap-8 px-5 sm:px-8 lg:px-12">
          <SectionHead title="Technical skills & stack" />

          {technologyUsage.length > 0 ? (
            <ToolkitBoard items={technologyUsage} kind="skill" />
          ) : (
            <p className="rounded-[12px] border border-dashed border-line bg-surface px-6 py-12 text-center text-[14px] text-muted">
              The technology list has not been filled in yet.
            </p>
          )}
        </div>
      </section>

      {/* 05 Achievements */}
      <section className="border-t border-line py-14 sm:py-20">
        <div className="mx-auto flex w-full max-w-[84rem] flex-col gap-8 px-5 sm:px-8 lg:px-12">
          <SectionHead title="Awards & achievements" />

          {achievements.length > 0 ? (
            <ul className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {achievements.map((achievement) => (
                <AchievementCard
                  key={achievement.id}
                  achievement={achievement}
                />
              ))}
            </ul>
          ) : (
            <p className="rounded-[12px] border border-dashed border-line bg-surface px-6 py-12 text-center text-[14px] text-muted">
              No achievements have been added yet.
            </p>
          )}
        </div>
      </section>
    </main>
  );
}
