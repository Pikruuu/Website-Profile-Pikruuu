import CollectionSection from "@/components/project/CollectionSection";
import { getPortfolioData } from "@/lib/data/projects";

export const dynamic = "force-dynamic";

export default async function ProjectPage() {
  const { projects, publications, projectTabs, publicationTabs } =
    await getPortfolioData();

  return (
    <main className="flex flex-1 flex-col bg-canvas">
      {/* Projects Collection */}
      <CollectionSection
        heading="Projects"
        tabs={projectTabs}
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
        tabs={publicationTabs}
        items={publications}
        paramKey="publikasi"
        emptyMessage="No publications in this category yet. Try another filter or show all publications."
        headingSize="section"
      />
    </main>
  );
}
