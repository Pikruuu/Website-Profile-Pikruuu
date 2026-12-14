import Image from "next/image";
import ToolkitBoard from "@/components/ToolkitBoard";
import {
  GridHairlines,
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

function AchievementCard({ achievement }: { achievement: AchievementRow }) {
  const year = new Date(achievement.created_at).getFullYear();
  const displayYear = Number.isFinite(year) ? year : 2025;

  return (
    <li className="flex flex-col justify-between gap-4 rounded-[16px] border border-line bg-surface p-6 shadow-wayfarer sm:p-7">
      <div className="flex flex-col gap-3">
        <p className="text-[13px] font-medium text-accent">
          Milestone &nbsp;•&nbsp; {displayYear}
        </p>

        <h3 className="font-display text-[28px] font-normal leading-[1.15] tracking-[-0.015em] text-ink [overflow-wrap:anywhere]">
          {achievement.title}
        </h3>

        {achievement.description ? (
          <p className="text-[15px] leading-[1.5] text-ink-soft">
            {achievement.description}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-4">
        <div className="h-px w-full bg-line" />

        {achievement.team_members.length > 0 ? (
          <div className="flex flex-col gap-1">
            <p className="text-[12px] font-medium text-muted">Team members</p>
            <p className="text-[14px] leading-[1.5] text-ink">
              {achievement.team_members.join("  •  ")}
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
  const { technologies } = portfolio;
  const aboutImage = getDisplayProfileImage(settings.profile_image_url);

  const details = [
    { label: "Name", value: about.name },
    { label: "Education", value: about.education },
    { label: "Location", value: about.location },
    { label: "Email", value: about.email },
  ] as const;

  return (
    <main className="flex flex-1 flex-col bg-canvas">
      {/* 01 About Intro */}
      <section className="relative overflow-hidden py-12 sm:py-16 lg:py-20">
        <GridHairlines />
        <div className="relative z-10 mx-auto flex w-full max-w-[84rem] flex-col gap-10 px-5 sm:px-8 lg:px-12">
          <SectionHead
            number="01"
            label="About"
            titleAs="h1"
            title={about.name}
            description="Information Technology student at Telkom University turning research into working software and hardware."
          />

          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[400px_1fr]">
            {/* AboutPortrait Card */}
            <div className="flex flex-col gap-4 rounded-[16px] border border-line bg-surface p-5 shadow-wayfarer sm:p-6">
              <div className="flex items-center justify-between text-[12px] font-medium">
                <span className="text-muted">Profile</span>
                <span className="text-accent">{about.location}, ID</span>
              </div>

              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[12px] bg-surface-2">
                <Image
                  src={aboutImage}
                  alt={`Photo of ${about.name}`}
                  fill
                  sizes="(max-width: 1024px) 100vw, 400px"
                  className="object-cover object-top"
                  priority
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-[13px] font-medium">
                <span className="text-ink">5th Semester &nbsp;•&nbsp; B.IT</span>
                <span className="text-accent">Available</span>
              </div>
              <p className="text-[12px] text-muted">
                Open to research &amp; engineering roles
              </p>
            </div>

            {/* AboutBioCard */}
            <div className="flex flex-col gap-5 rounded-[16px] border border-line bg-surface p-6 shadow-wayfarer sm:p-8">
              <p className="text-[15px] leading-[1.6] text-ink sm:text-[16px]">
                {about.summary}
              </p>

              <dl className="flex flex-col">
                {details.map((detail) => (
                  <div
                    key={detail.label}
                    className="grid grid-cols-1 gap-1 border-t border-line py-3.5 sm:grid-cols-[140px_1fr] sm:items-center sm:gap-6"
                  >
                    <dt className="text-[13px] font-medium text-muted">
                      {detail.label}
                    </dt>
                    <dd className="text-[15px] text-ink [overflow-wrap:anywhere]">
                      {detail.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* 02 Toolkit Board */}
      <section className="relative overflow-hidden py-12 sm:py-16 lg:py-20">
        <GridHairlines />
        <div className="relative z-10 mx-auto flex w-full max-w-[84rem] flex-col gap-10 px-5 sm:px-8 lg:px-12">
          <SectionHead
            number="02"
            label="Toolkit"
            title={
              technologies.length > 0
                ? `${technologies.length} technologies in production`
                : "Technologies in production"
            }
            description="Languages, frameworks, and embedded hardware used to build and deploy current projects."
          />

          {technologies.length > 0 ? (
            <ToolkitBoard technologies={technologies} />
          ) : (
            <p className="rounded-[12px] border border-dashed border-line bg-surface px-6 py-12 text-center text-[14px] text-muted">
              The technology list has not been filled in yet.
            </p>
          )}
        </div>
      </section>

      {/* 03 Achievements */}
      <section className="relative overflow-hidden pb-20 pt-12 sm:pb-24 sm:pt-16">
        <GridHairlines />
        <div className="relative z-10 mx-auto flex w-full max-w-[84rem] flex-col gap-10 px-5 sm:px-8 lg:px-12">
          <SectionHead
            number="03"
            label="Achievements"
            title="Awards and collaborative milestones"
            description="Recognitions earned alongside multidisciplinary teams at Telkom University."
          />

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
