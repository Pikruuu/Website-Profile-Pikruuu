import SumProject from "@/components/SumProject";
import CollectionSection from "@/components/project/CollectionSection";
import { getPortfolioData } from "@/lib/data/projects";
import { TABS_PROJECT, TABS_PUBLIKASI } from "@/lib/projects";

export const dynamic = "force-dynamic";

export default async function ProjectPage() {
    const { projects, publications, stats } = await getPortfolioData();

    return (
        <main className="flex flex-1 flex-col">
            <section className="relative mx-auto w-full max-w-[88rem] overflow-hidden px-5 pt-12 sm:px-8 sm:pt-16 lg:px-12 lg:pt-20">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-grid opacity-50 [mask-image:linear-gradient(to_bottom,black,transparent_80%)] [-webkit-mask-image:linear-gradient(to_bottom,black,transparent_80%)]"
                />
                <div className="relative z-10 flex items-center gap-4 text-[10px] font-bold uppercase tracking-[0.2em] text-muted">
                    <span className="text-lime-600">02</span>
                    <span>Portfolio</span>
                    <span className="h-px flex-1 bg-line" aria-hidden="true" />
                </div>

                <header className="relative z-10 mt-8 grid gap-6 pb-10 lg:grid-cols-[1.25fr_0.75fr] lg:items-end lg:gap-12 lg:pb-14">
                    <div className="min-w-0">
                        <h1 className="text-[clamp(2.6rem,6vw,4.75rem)] font-bold uppercase leading-[0.95] tracking-[-0.04em]">
                            My Project<span className="text-lime-600">.</span>
                        </h1>
                        <div className="mt-5 flex flex-wrap items-center gap-3 text-[10px] font-bold uppercase tracking-[0.18em] text-muted">
                            <span>
                                {String(projects.length).padStart(2, "0")}{" "}
                                Projects
                            </span>
                            <span
                                aria-hidden="true"
                                className="h-1 w-1 rounded-full bg-lime-600"
                            />
                            <span>
                                {String(publications.length).padStart(2, "0")}{" "}
                                Publications
                            </span>
                        </div>
                    </div>
                    <p className="max-w-xl text-[13px] leading-relaxed text-muted sm:text-sm">
                        Welcome to my project portfolio. Here, you will find a
                        carefully curated collection of my past and ongoing
                        work. Each project represents a unique challenge I have
                        tackled, reflecting my continuous learning process and
                        dedication to building effective solutions.
                    </p>
                </header>
            </section>

            <section
                className="mx-auto w-full max-w-[88rem] px-5 py-8 sm:px-8 lg:px-12"
                aria-label="Portfolio summary"
            >
                <SumProject stats={stats} />
            </section>

            <div className="mx-auto flex w-full max-w-[88rem] flex-col gap-14 px-5 pb-20 sm:px-8 lg:gap-16 lg:px-12">
                <CollectionSection
                    heading="Projects"
                    tabs={TABS_PROJECT}
                    items={projects}
                    paramKey="project"
                    emptyMessage="No projects in this category yet. Try another filter or show all projects."
                />

                <CollectionSection
                    heading="Publications"
                    tabs={TABS_PUBLIKASI}
                    items={publications}
                    paramKey="publikasi"
                    emptyMessage="No publications in this category yet. Try another filter or show all publications."
                />
            </div>
        </main>
    );
}
