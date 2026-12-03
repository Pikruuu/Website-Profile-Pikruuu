import Image from "next/image";
import Link from "next/link";
import Tombol from "@/components/Tombol";
import { KartuTipeCol } from "@/components/Kartu";
import SumProject from "@/components/SumProject";
import { getPortfolioData } from "@/lib/data/projects";
import { getSiteSettings } from "@/lib/data/settings";
import { getDisplayProfileImage } from "@/lib/images";

export const dynamic = "force-dynamic";

const INTERESTS = [
    "Artificial Intelligence",
    "Machine Learning",
    "Data",
    "IoT",
    "Robotics",
    "Web Development",
    "Mobile Apps",
];

export default async function Home() {
    const [{ selected, stats }, settings] = await Promise.all([
        getPortfolioData(),
        getSiteSettings(),
    ]);
    const profileImage = getDisplayProfileImage(settings.profile_image_url);

    return (
        <main className="flex flex-1 flex-col">
            <section className="relative overflow-hidden border-b border-line">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-grid opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent_90%)] [-webkit-mask-image:linear-gradient(to_bottom,black,transparent_90%)]"
                />
                <div className="relative z-10 mx-auto grid w-full max-w-[88rem] grid-cols-1 items-center gap-10 px-5 py-14 sm:px-8 sm:py-16 lg:grid-cols-2 lg:gap-16 lg:px-12 lg:py-20">
                    <div className="flex min-w-0 animate-masuk-mulus flex-col gap-6">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[10px] font-bold uppercase tracking-[0.18em] text-muted">
                            <span className="flex items-center gap-2">
                                <span className="h-2 w-2 animate-denyut rounded-full bg-lime-600" />
                                Available for work
                            </span>
                            <span className="hidden h-px w-6 bg-line sm:block" />
                            <span>Portfolio / 2026</span>
                        </div>

                        <h1 className="text-[clamp(2.6rem,5.6vw,5rem)] font-bold uppercase leading-[0.98] tracking-[-0.04em]">
                            Hello,
                            <br />
                            Welcome!
                            <br />
                            <span className="mt-2 inline-block rounded-2xl bg-lime px-4 py-1 text-obsidian">
                                I&apos;m Fikri.
                            </span>
                        </h1>

                        <p className="max-w-xl text-[14px] leading-relaxed text-muted sm:text-base">
                            I&apos;m an IT student, developer, and problem solver
                            who enjoys researching technology and turning ideas
                            into practical solutions. My interests span AI, ML,
                            data, IoT, and robotics.
                        </p>

                        <div className="flex flex-col gap-3 sm:flex-row">
                            <Tombol
                                text="View My Work"
                                link="/project"
                                variant="dark"
                            />
                            <Tombol
                                text="Download CV"
                                link="/cv"
                                variant="secondary"
                            />
                        </div>

                        <div className="mt-1 flex items-center justify-between gap-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">
                            <span className="flex items-center gap-3">
                                <span className="h-6 w-px bg-line" />
                                Surabaya, Indonesia
                            </span>
                            <span className="hidden items-center gap-3 lg:flex">
                                Scroll
                                <span className="relative block h-8 w-px overflow-hidden bg-line">
                                    <span className="absolute inset-x-0 top-0 h-full animate-turun bg-lime-600" />
                                </span>
                            </span>
                        </div>
                    </div>

                    <div className="mx-auto w-full max-w-[22rem] animate-masuk-mulus lg:max-w-[24rem]">
                        <div className="overflow-hidden rounded-[28px] border border-line bg-surface p-3 shadow-lg sm:p-4">
                            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[20px] bg-surface-2">
                                <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between border-b border-white/10 bg-obsidian/70 px-4 py-2.5 text-[9px] font-bold uppercase tracking-[0.18em] text-white/70 backdrop-blur">
                                    <span>Portrait</span>
                                    <span className="text-lime">01</span>
                                </div>
                                <Image
                                    src={profileImage}
                                    alt="Photo of Muhammad Fikri Al Fathoni"
                                    fill
                                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 45vw, 40vw"
                                    className="object-cover object-center"
                                    priority
                                />
                                <span className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full bg-lime px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.12em] text-obsidian shadow-sm">
                                    <span className="h-1.5 w-1.5 rounded-full bg-obsidian" />
                                    Open to collaborate
                                </span>
                            </div>
                            <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                                <span>M. Fikri Al Fathoni</span>
                                <span>Surabaya, ID</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <div className="overflow-hidden bg-obsidian py-4 text-white">
                <p className="sr-only">
                    Fields I work in: {INTERESTS.join(", ")}.
                </p>
                <div className="[mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)] [-webkit-mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
                    <div
                        className="flex w-max animate-pita items-center whitespace-nowrap"
                        aria-hidden="true"
                    >
                        {[...INTERESTS, ...INTERESTS].map((interest, index) => (
                            <span
                                key={`${interest}-${index}`}
                                className="mr-6 flex items-center gap-6 sm:mr-10 sm:gap-10"
                            >
                                <span className="text-[10px] font-bold uppercase tracking-[0.24em] sm:tracking-[0.28em]">
                                    {interest}
                                </span>
                                <span className="text-lime">✦</span>
                            </span>
                        ))}
                    </div>
                </div>
            </div>

            <section
                className="border-b border-line"
                aria-label="Portfolio summary"
            >
                <div className="mx-auto w-full max-w-[88rem] px-5 py-12 sm:px-8 lg:px-12 lg:py-16">
                    <div className="mb-6 flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.2em] text-muted">
                        <span className="text-lime-600">00</span>
                        <span>At a glance</span>
                        <span className="h-px flex-1 bg-line" />
                    </div>
                    <SumProject stats={stats} />
                </div>
            </section>

            <section
                className="mx-auto w-full max-w-[88rem] px-5 py-14 sm:px-8 lg:px-12 lg:py-20"
                aria-labelledby="selected-projects"
            >
                <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted">
                            <span className="mr-2 text-lime-600">✦</span>
                            01 — Selected Work
                        </p>
                        <h2
                            id="selected-projects"
                            className="mt-3 text-3xl font-bold uppercase tracking-tight sm:text-4xl"
                        >
                            Selected Project
                        </h2>
                    </div>
                    <Link
                        href="/project"
                        className="group inline-flex w-fit items-center gap-2 rounded-full border border-line bg-surface px-5 py-3 text-[12px] font-semibold shadow-sm transition-all duration-300 hover:border-lime-600 hover:shadow-md"
                    >
                        View all projects
                        <span
                            aria-hidden="true"
                            className="transition-transform duration-300 group-hover:translate-x-1"
                        >
                            →
                        </span>
                    </Link>
                </div>

                {selected.length > 0 ? (
                    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {selected.map((item, index) => (
                            <KartuTipeCol
                                key={`${item.category}-${item.id}`}
                                photo={item.photo}
                                nomor={String(index + 1).padStart(2, "0")}
                                title={item.title}
                                href={item.href}
                                deskripsi={item.deskripsi}
                                marker={item.marker}
                            />
                        ))}
                    </ul>
                ) : (
                    <p className="rounded-[24px] border border-dashed border-line px-6 py-12 text-center text-[13px] text-muted">
                        No projects have been published yet.
                    </p>
                )}
            </section>
        </main>
    );
}
