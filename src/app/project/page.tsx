import SumProject from "@/components/SumProject";
import { SectionHead } from "@/components/WayfarerPrimitives";
import CollectionSection from "@/components/project/CollectionSection";
import { getPortfolioData } from "@/lib/data/projects";
import { TABS_PROJECT, TABS_PUBLIKASI } from "@/lib/projects";

export const dynamic = "force-dynamic";

export default async function ProjectPage() {
  const { projects, publications, stats } = await getPortfolioData();

  return (
    <main className="flex flex-1 flex-col bg-canvas">
      {/* Portfolio Header & Summary Cards */}
      <section className="py-12 sm:py-16">
        <div className="mx-auto flex w-full max-w-[84rem] flex-col gap-8 px-5 sm:px-8 lg:px-12">
          <SectionHead titleAs="h1" title="Projects & publications" />

          <SumProject stats={stats} />
        </div>
      </section>

      {/* Projects Collection */}
      <CollectionSection
        heading="Projects"
        tabs={TABS_PROJECT}
        items={projects}
        paramKey="project"
        emptyMessage="No projects in this category yet. Try another filter or show all projects."
      />

      {/* Publications Collection */}
      <CollectionSection
        heading="Publications"
        tabs={TABS_PUBLIKASI}
        items={publications}
        paramKey="publikasi"
        emptyMessage="No publications in this category yet. Try another filter or show all publications."
      />
    </main>
  );
}
