import SumProject from "@/components/SumProject";
import { GridHairlines, SectionHead } from "@/components/WayfarerPrimitives";
import CollectionSection from "@/components/project/CollectionSection";
import { getPortfolioData } from "@/lib/data/projects";
import { TABS_PROJECT, TABS_PUBLIKASI } from "@/lib/projects";

export const dynamic = "force-dynamic";

export default async function ProjectPage() {
  const { projects, publications, stats } = await getPortfolioData();

  return (
    <main className="flex flex-1 flex-col bg-canvas pb-12">
      {/* 02 Portfolio Header & FactsRow */}
      <section className="relative overflow-hidden py-12 sm:py-16 lg:py-20">
        <GridHairlines />
        <div className="relative z-10 mx-auto flex w-full max-w-[84rem] flex-col gap-10 px-5 sm:px-8 lg:px-12">
          <SectionHead
            number="02"
            label="Portfolio"
            titleAs="h1"
            title="Projects and publications"
            description={`${projects.length} projects and ${publications.length} publications spanning full-stack web software, assistive smart glasses, and documentation.`}
          />

          <SumProject stats={stats} />
        </div>
      </section>

      {/* 01 Projects Collection */}
      <CollectionSection
        sectionNumber="01"
        heading="Projects"
        description="Filter by domain across web apps, mobile apps, IoT/robotics, and data/ML."
        tabs={TABS_PROJECT}
        items={projects}
        paramKey="project"
        emptyMessage="No projects in this category yet. Try another filter or show all projects."
      />

      {/* 02 Publications Collection */}
      <CollectionSection
        sectionNumber="02"
        heading="Publications"
        description="Community service articles, intellectual property modules, and technical guides."
        tabs={TABS_PUBLIKASI}
        items={publications}
        paramKey="publikasi"
        emptyMessage="No publications in this category yet. Try another filter or show all publications."
      />
    </main>
  );
}
