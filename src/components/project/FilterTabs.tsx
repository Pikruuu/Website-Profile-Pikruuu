"use client";

import { useRef, type KeyboardEvent } from "react";
import type { FilterTab } from "@/lib/projects";

interface FilterTabsProps {
  tabs: readonly FilterTab[];
  activeTab: string;
  onChange: (tabId: string) => void;
  label: string;
  idPrefix: string;
  panelId: string;
}

export default function FilterTabs({
  tabs,
  activeTab,
  onChange,
  label,
  idPrefix,
  panelId,
}: FilterTabsProps) {
  const tabRefs = useRef(new Map<string, HTMLButtonElement>());

  const focusTab = (index: number) => {
    const tab = tabs[index];

    if (!tab) {
      return;
    }

    onChange(tab.id);

    const element = tabRefs.current.get(tab.id);
    element?.focus();
    element?.scrollIntoView({ block: "nearest", inline: "nearest" });
  };

  const handleKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    switch (event.key) {
      case "ArrowRight":
      case "ArrowDown":
        event.preventDefault();
        focusTab((index + 1) % tabs.length);
        break;
      case "ArrowLeft":
      case "ArrowUp":
        event.preventDefault();
        focusTab((index - 1 + tabs.length) % tabs.length);
        break;
      case "Home":
        event.preventDefault();
        focusTab(0);
        break;
      case "End":
        event.preventDefault();
        focusTab(tabs.length - 1);
        break;
    }
  };

  return (
    <div className="scrollbar-none overflow-x-auto pb-1">
      <div
        role="tablist"
        aria-label={label}
        className="flex w-max min-w-full items-center gap-2"
      >
        {tabs.map((tab, index) => {
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              ref={(element) => {
                if (element) {
                  tabRefs.current.set(tab.id, element);
                } else {
                  tabRefs.current.delete(tab.id);
                }
              }}
              id={`${idPrefix}-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={panelId}
              aria-label={tab.label}
              tabIndex={isActive ? 0 : -1}
              onClick={() => onChange(tab.id)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={`inline-flex h-9 shrink-0 cursor-pointer items-center rounded-[8px] px-4 text-[13px] font-medium transition-colors duration-200 ${
                isActive
                  ? "bg-ink text-canvas"
                  : "border border-line bg-surface text-ink hover:border-line-strong"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
