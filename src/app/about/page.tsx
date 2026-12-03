import Image from "next/image";
import Icon from "@/components/Icon";
import { getAboutContent } from "@/lib/about";
import { getAchievements } from "@/lib/data/achievements";
import { getPortfolioData } from "@/lib/data/projects";
import { getSiteSettings } from "@/lib/data/settings";
import { getDisplayProfileImage } from "@/lib/images";
import type { AchievementRow } from "@/types/project";

export const dynamic = "force-dynamic";

function AchievementCard({ achievement }: { achievement: AchievementRow }) {
    return (
        <li className="flex flex-col rounded-[24px] border border-line bg-surface p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
            <div className="flex items-start justify-between gap-3">
                <h3 className="min-w-0 text-base font-bold leading-snug [overflow-wrap:anywhere]">
                    {achievement.title}
                </h3>
                {achievement.certificate_url ? (
                    <a
                        href={achievement.certificate_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open certificate ${achievement.title}`}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface-2 text-xs transition-colors duration-300 hover:bg-lime hover:text-obsidian"
                    >
                        ↗
                    </a>
                ) : null}
            </div>

            {achievement.description ? (
                <p className="mt-3 text-[13px] leading-relaxed text-muted">
                    {achievement.description}
                </p>
            ) : null}

            {achievement.team_members.length > 0 ? (
                <div className="mt-4 border-t border-line pt-4">
                    <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-muted">
                        Team members
                    </p>
                    <ul className="mt-2 flex flex-wrap gap-1.5">
                        {achievement.team_members.map((member) => (
                            <li
                                key={member}
                                className="rounded-full bg-surface-2 px-2.5 py-1 text-[10px] leading-snug text-ink-soft"
                            >
                                {member}
                            </li>
                        ))}
                    </ul>
                </div>
            ) : null}

            {achievement.certificate_url ? (
                <a
                    href={achievement.certificate_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex w-fit items-center gap-2 rounded-full bg-obsidian px-4 py-2.5 text-[11px] font-semibold text-white transition-colors duration-300 hover:bg-lime hover:text-obsidian"
                >
                    View certificate
                    <span aria-hidden="true">↗</span>
                </a>
            ) : null}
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
        { icon: "user", label: "Name", value: about.name },
        { icon: "education", label: "Education", value: about.education },
        { icon: "location", label: "Location", value: about.location },
        { icon: "email", label: "Email", value: about.email },
    ] as const;

    return (
        <main className="flex flex-1 flex-col">
            <section className="relative mx-auto w-full max-w-[88rem] px-5 pt-12 sm:px-8 sm:pt-16 lg:px-12 lg:pt-20">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-grid opacity-50 [mask-image:linear-gradient(to_bottom,black,transparent_75%)] [-webkit-mask-image:linear-gradient(to_bottom,black,transparent_75%)]"
                />
                <div className="relative z-10 flex items-center gap-4 text-[10px] font-bold uppercase tracking-[0.2em] text-muted">
                    <span className="text-lime-600">01</span>
                    <span>About</span>
                    <span className="h-px flex-1 bg-line" aria-hidden="true" />
                </div>

                <div className="relative z-10 mt-8 grid gap-6 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] md:items-start md:gap-8">
                    <div className="order-2 mx-auto w-full max-w-sm md:order-1 md:mx-0 md:max-w-none lg:sticky lg:top-28">
                        <div className="overflow-hidden rounded-[28px] border border-line bg-surface p-4 shadow-md sm:p-5">
                            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[20px] bg-surface-2">
                                <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between border-b border-white/10 bg-obsidian/70 px-4 py-2.5 text-[9px] font-bold uppercase tracking-[0.18em] text-white/70 backdrop-blur">
                                    <span>Portrait</span>
                                    <span className="text-lime">02</span>
                                </div>
                                <Image
                                    src={aboutImage}
                                    alt={`Photo of ${about.name}`}
                                    fill
                                    sizes="(max-width: 768px) 80vw, (max-width: 1024px) 35vw, 40vw"
                                    className="object-cover object-center"
                                    priority
                                />
                                <span className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full bg-lime px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.12em] text-obsidian shadow-sm">
                                    <span className="h-1.5 w-1.5 animate-denyut rounded-full bg-obsidian" />
                                    Open to collaborate
                                </span>
                            </div>
                            <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                                <span>{about.name}</span>
                                <span>{about.location}</span>
                            </div>
                        </div>
                    </div>

                    <div className="order-1 flex min-w-0 flex-col gap-7 md:order-2">
                        <div className="rounded-[28px] border border-line bg-surface p-6 shadow-md sm:p-8">
                            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted">
                                <span className="mr-2 text-lime-600">✦</span>
                                Hello, I&apos;m
                            </p>
                            <h1 className="mt-4 text-[clamp(2.4rem,5vw,4rem)] font-bold uppercase leading-none tracking-[-0.04em]">
                                <span className="inline-block rounded-2xl bg-lime px-4 py-2 text-obsidian">
                                    {about.nickname}
                                </span>
                            </h1>
                            <p className="mt-6 text-[14px] leading-relaxed text-muted sm:text-base">
                                {about.summary}
                            </p>

                            <dl className="mt-7 border-t border-line">
                                {details.map((detail) => (
                                    <div
                                        key={detail.label}
                                        className="grid min-w-0 grid-cols-[1.5rem_minmax(0,1fr)] gap-x-3 gap-y-1 border-b border-line py-4 transition-colors lg:grid-cols-[2rem_7rem_minmax(0,1fr)] lg:items-center lg:gap-x-5"
                                    >
                                        <span className="text-lime-600">
                                            <Icon name={detail.icon} size={19} />
                                        </span>
                                        <dt className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted">
                                            {detail.label}
                                        </dt>
                                        <dd className="col-start-2 text-[13px] leading-relaxed [overflow-wrap:anywhere] lg:col-start-3 sm:text-sm">
                                            {detail.value}
                                        </dd>
                                    </div>
                                ))}
                            </dl>
                        </div>
                    </div>
                </div>
            </section>

            <section className="mx-auto w-full max-w-[88rem] px-5 py-14 sm:px-8 lg:px-12 lg:py-20">
                <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
                    <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted">
                            <span className="mr-2 text-lime-600">✦</span>
                            02 — Toolkit
                        </p>
                        <h2 className="mt-3 text-3xl font-bold uppercase tracking-tight sm:text-4xl">
                            Technologies Used
                        </h2>
                        <p className="mt-4 max-w-xs text-[13px] leading-relaxed text-muted sm:text-sm">
                            Tools and languages I use to design, build, and ship
                            ideas into working products.
                        </p>
                    </div>

                    {technologies.length > 0 ? (
                        <ul className="flex flex-wrap gap-2.5">
                            {technologies.map((technology, index) => (
                                <li
                                    key={`${technology}-${index}`}
                                    className={`inline-flex items-center gap-2 rounded-full border px-4 py-3 shadow-sm transition-transform duration-300 hover:-translate-y-0.5 ${
                                        index % 9 === 0
                                            ? "border-obsidian bg-obsidian text-white"
                                            : index % 9 === 2 || index % 9 === 4
                                              ? "border-lime bg-lime text-obsidian"
                                              : "border-line bg-surface text-ink"
                                    }`}
                                >
                                    <span className="text-[9px] font-bold opacity-60">
                                        {String(index + 1).padStart(2, "0")}
                                    </span>
                                    <span className="text-[12px] font-semibold uppercase tracking-[0.06em] sm:text-[13px]">
                                        {technology}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="rounded-[24px] border border-dashed border-line px-6 py-12 text-center text-[13px] text-muted">
                            The technology list has not been filled in yet.
                        </p>
                    )}
                </div>
            </section>

            <section className="mx-auto w-full max-w-[88rem] px-5 pb-16 sm:px-8 lg:px-12 lg:pb-24">
                <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
                    <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted">
                            <span className="mr-2 text-lime-600">✦</span>
                            03 — Achievements
                        </p>
                        <h2 className="mt-3 text-3xl font-bold uppercase tracking-tight sm:text-4xl">
                            Achievements
                        </h2>
                        <p className="mt-4 max-w-xs text-[13px] leading-relaxed text-muted sm:text-sm">
                            Awards, certificates, and collaborative achievements
                            I am proud to be part of.
                        </p>
                    </div>

                    {achievements.length > 0 ? (
                        <ul className="grid gap-4 sm:grid-cols-2">
                            {achievements.map((achievement) => (
                                <AchievementCard
                                    key={achievement.id}
                                    achievement={achievement}
                                />
                            ))}
                        </ul>
                    ) : (
                        <p className="rounded-[24px] border border-dashed border-line px-6 py-12 text-center text-[13px] text-muted">
                            No achievements have been added yet.
                        </p>
                    )}
                </div>
            </section>
        </main>
    );
}
