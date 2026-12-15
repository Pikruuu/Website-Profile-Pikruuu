import CollectionSection from "@/components/project/CollectionSection";
import { getPortfolioData } from "@/lib/data/projects";
import { TABS_PROJECT, TABS_PUBLIKASI } from "@/lib/projects";

export const dynamic = "force-dynamic";

export default async function ProjectPage() {
  const { projects, publications } = await getPortfolioData();

  return (
    <main className="flex flex-1 flex-col bg-canvas">
      {/* Projects Collection */}
      <CollectionSection
        heading="Projects"
        tabs={TABS_PROJECT}
        items={projects}
        paramKey="project"
        emptyMessage="No projects in this category yet. Try another filter or show all projects."
        titleAs="h1"
        headingSize="main"
        showTopBorder={false}
      />

      {/* Publications Collection */}
      <CollectionSection
        heading="Publications"
        tabs={TABS_PUBLIKASI}
        items={publications}
        paramKey="publikasi"
        emptyMessage="No publications in this category yet. Try another filter or show all publications."
        headingSize="section"
      />
    </main>
  );
}
