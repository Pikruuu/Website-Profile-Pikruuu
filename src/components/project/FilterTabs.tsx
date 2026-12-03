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
        <>
            <div className="sm:hidden">
                <label
                    htmlFor={`${idPrefix}-filter`}
                    className="mb-2 block text-[10px] font-bold uppercase tracking-[0.18em] text-muted"
                >
                    {label}
                </label>
                <div className="relative">
                    <select
                        id={`${idPrefix}-filter`}
                        value={activeTab}
                        onChange={(event) => onChange(event.target.value)}
                        className="w-full cursor-pointer appearance-none rounded-full border border-line bg-surface py-3.5 pl-5 pr-12 text-sm font-semibold text-ink shadow-sm"
                    >
                        {tabs.map((tab, index) => (
                            <option key={tab.id} value={tab.id}>
                                {String(index + 1).padStart(2, "0")} —{" "}
                                {tab.label}
                            </option>
                        ))}
                    </select>
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                        focusable="false"
                        className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2 text-lime-600"
                    >
                        <path d="m6 9 6 6 6-6" />
                    </svg>
                </div>
            </div>

            <div className="scrollbar-none hidden overflow-x-auto pb-1 sm:block">
                <div
                    role="tablist"
                    aria-label={label}
                    className="flex w-max min-w-full items-center gap-2.5"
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
                                onKeyDown={(event) =>
                                    handleKeyDown(event, index)
                                }
                                className={`inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full border px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] transition-all duration-300 sm:px-5 ${
                                    isActive
                                        ? "border-obsidian bg-obsidian text-white shadow-sm"
                                        : "border-line bg-surface text-muted hover:border-lime-600 hover:text-ink"
                                }`}
                            >
                                <span className="text-[9px] font-bold opacity-60">
                                    {String(index + 1).padStart(2, "0")}
                                </span>
                                {tab.label}
                            </button>
                        );
                    })}
                </div>
            </div>
        </>
    );
}
