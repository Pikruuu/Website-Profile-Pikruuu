"use client";

import { useMemo } from "react";
import { SectionHead } from "@/components/WayfarerPrimitives";
import CollectionGrid from "@/components/project/CollectionGrid";
import FilterTabs from "@/components/project/FilterTabs";
import { useFilterParam } from "@/components/project/useFilterParam";
import type { CollectionItem, FilterTab } from "@/lib/projects";

interface CollectionSectionProps {
  heading: string;
  tabs: readonly FilterTab[];
  items: readonly CollectionItem[];
  paramKey: string;
  emptyMessage: string;
  titleAs?: "h1" | "h2";
  headingSize?: "main" | "section" | "sub";
  showTopBorder?: boolean;
}

export default function CollectionSection({
  heading,
  tabs,
  items,
  paramKey,
  emptyMessage,
  titleAs = "h2",
  headingSize = "sub",
  showTopBorder = true,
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
      className={`${showTopBorder ? "border-t border-line " : ""}py-12 sm:py-16`}
    >
      <div className="mx-auto flex w-full max-w-[84rem] flex-col gap-6 px-5 sm:px-8 lg:px-12">
        <SectionHead
          titleAs={titleAs}
          size={headingSize}
          titleId={headingId}
          title={`${heading} (${items.length})`}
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
