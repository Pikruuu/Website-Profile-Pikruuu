"use client";

import { useMemo } from "react";
import { GridHairlines, SectionHead } from "@/components/WayfarerPrimitives";
import CollectionGrid from "@/components/project/CollectionGrid";
import FilterTabs from "@/components/project/FilterTabs";
import { useFilterParam } from "@/components/project/useFilterParam";
import type { CollectionItem, FilterTab } from "@/lib/projects";

interface CollectionSectionProps {
  sectionNumber?: string;
  heading: string;
  description?: string;
  tabs: readonly FilterTab[];
  items: readonly CollectionItem[];
  paramKey: string;
  emptyMessage: string;
}

export default function CollectionSection({
  sectionNumber = "01",
  heading,
  description,
  tabs,
  items,
  paramKey,
  emptyMessage,
}: CollectionSectionProps) {
  const validIds = useMemo(() => tabs.map((tab) => tab.id), [tabs]);
  const [activeTab, changeTab] = useFilterParam(paramKey, validIds);

  const filteredItems = useMemo(
    () =>
      activeTab === "all"
        ? items
        : items.filter((item) => item.category === activeTab),
    [activeTab, items]
  );

  const headingId = `${paramKey}-heading`;
  const panelId = `${paramKey}-panel`;

  return (
    <section
      aria-labelledby={headingId}
      className="relative overflow-hidden py-10 sm:py-14"
    >
      <GridHairlines />
      <div className="relative z-10 mx-auto flex w-full max-w-[84rem] flex-col gap-8 px-5 sm:px-8 lg:px-12">
        <SectionHead
          number={sectionNumber}
          label="Collection"
          titleId={headingId}
          title={`${heading} (${items.length})`}
          description={description}
        />

        <FilterTabs
          tabs={tabs}
          activeTab={activeTab}
          onChange={changeTab}
          label={`Filter ${heading.toLowerCase()}`}
          idPrefix={paramKey}
          panelId={panelId}
        />

        <div
          id={panelId}
          role="tabpanel"
          aria-labelledby={`${paramKey}-tab-${activeTab}`}
          className="focus-visible:outline-none"
        >
          <CollectionGrid
            items={filteredItems}
            emptyMessage={emptyMessage}
            onReset={() => changeTab("all")}
          />
        </div>
      </div>
    </section>
  );
}
