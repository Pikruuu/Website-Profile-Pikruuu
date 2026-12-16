"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowRightIcon } from "@/components/WayfarerPrimitives";
import { getProjectPath } from "@/lib/projects";
import type { UsageBreakdownItem, UsageProjectRef } from "@/types/project";

function SkillProjectThumb({
  src,
  alt,
  categoryLabel,
}: {
  src: string | null;
  alt: string;
  categoryLabel: string;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[8px] border border-line/80 bg-surface">
      {!src || failed ? (
        <div className="flex h-full w-full items-center justify-center bg-surface-2 px-4 text-center">
          <span className="text-[12px] font-medium text-muted">
            {categoryLabel}
          </span>
        </div>
      ) : (
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(max-width: 640px) 260px, 300px"
          className="object-cover"
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}

function SkillProjectCard({ project }: { project: UsageProjectRef }) {
  return (
    <Link
      href={getProjectPath(project.slug)}
      className="group flex h-full w-[264px] shrink-0 snap-start flex-col justify-between gap-4 rounded-[16px] border border-line bg-surface-2/55 p-3 transition-colors duration-200 hover:border-accent hover:bg-surface-2 sm:w-[296px]"
    >
      <div className="flex flex-col gap-3">
        <SkillProjectThumb
          src={project.imageUrl}
          alt={project.title}
          categoryLabel={project.categoryLabel}
        />

        <div className="flex flex-col gap-1 px-1">
          <h4 className="line-clamp-1 font-display text-[20px] font-normal leading-[1.2] tracking-[-0.015em] text-ink transition-colors group-hover:text-accent">
            {project.title}
          </h4>
          <p className="truncate text-[13px] text-muted">
            {project.categoryLabel} &nbsp;•&nbsp; {project.periodLabel}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 px-1 pt-1">
        <div className="flex items-center gap-4">
          <div className="flex flex-col">
            <span className="text-[13px] font-semibold leading-tight text-ink">
              {project.statusLabel}
            </span>
            <span className="text-[11px] text-muted">Status</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[13px] font-semibold leading-tight tabular-nums text-ink">
              {project.techCount} {project.techCount === 1 ? "tool" : "tools"}
            </span>
            <span className="text-[11px] text-muted">Stack</span>
          </div>
        </div>

        <span className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-ink px-4 text-[12px] font-semibold text-canvas transition-colors duration-200 group-hover:bg-accent">
          <span>See more</span>
          <ArrowRightIcon size={13} />
        </span>
      </div>
    </Link>
  );
}

export default function ToolkitBoard({
  items,
  kind = "skill",
}: {
  items: UsageBreakdownItem[];
  kind?: "skill" | "role";
}) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const carouselRef = useRef<HTMLUListElement>(null);
  const active = items[selectedIndex] ?? items[0];

  if (!active) {
    return null;
  }

  const isRole = kind === "role";
  const categoryLabels = active.categories;
  const selectedLabel = isRole ? "Selected role" : "Selected skill";
  const relatedLabel = isRole ? "Tech used" : "Used with";
  const projectsHeading = isRole
    ? active.projects.length === 1
      ? "Project in this role"
      : `Projects in this role (${active.projects.length})`
    : active.projects.length === 1
      ? "Project using this skill"
      : `Projects using this skill (${active.projects.length})`;

  const selectItem = (idx: number) => {
    setSelectedIndex(idx);
    carouselRef.current?.scrollTo({ left: 0, behavior: "auto" });
  };

  const scrollProjects = (direction: "prev" | "next") => {
    const container = carouselRef.current;
    if (!container) return;
    const distance = direction === "next" ? 312 : -312;
    container.scrollBy({ left: distance, behavior: "smooth" });
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Mobile 2-column selectable chip grid */}
      <ul className="grid grid-cols-2 gap-3 md:hidden">
        {items.map((item, idx) => {
          const isSelected = idx === selectedIndex;
          return (
            <li key={`${item.name}-${idx}`}>
              <button
                type="button"
                onClick={() => selectItem(idx)}
                aria-pressed={isSelected}
                className={`flex h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-[8px] border px-4 text-[13px] font-medium transition-colors ${
                  isSelected
                    ? "border-accent bg-surface text-ink shadow-control"
                    : "border-line bg-surface/60 text-ink-soft"
                }`}
              >
                <span className="truncate">{item.name}</span>
                <span
                  className={`shrink-0 text-[12px] tabular-nums ${
                    isSelected ? "font-semibold text-accent" : "text-muted"
                  }`}
                >
                  {item.percentage}%
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {/* Desktop Standing Bar Chart Board */}
      <div className="hidden overflow-hidden rounded-[16px] border border-line bg-surface/40 md:block">
        <div className="flex divide-x divide-line overflow-x-auto">
          {items.map((item, idx) => {
            const isSelected = idx === selectedIndex;
            return (
              <button
                key={`${item.name}-${idx}`}
                type="button"
                title={item.name}
                onClick={() => selectItem(idx)}
                aria-pressed={isSelected}
                className={`group flex h-[216px] min-w-[84px] flex-1 cursor-pointer flex-col items-center justify-between px-2 py-4 transition-colors duration-200 ${
                  isSelected ? "bg-surface" : "hover:bg-surface/70"
                }`}
              >
                <span
                  className={`text-[12px] font-semibold tabular-nums ${
                    isSelected ? "text-accent" : "text-ink"
                  }`}
                >
                  {item.percentage}%
                </span>

                <div className="flex h-[120px] w-5 items-end overflow-hidden rounded-[4px] bg-surface-2">
                  <span
                    className={`block h-full w-full origin-bottom transition-[background-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isSelected
                        ? "bg-accent"
                        : "bg-muted/80 group-hover:bg-ink-soft"
                    }`}
                    style={{ transform: `scaleY(${item.percentage / 100})` }}
                  />
                </div>

                <span className="max-w-full truncate text-center text-[13px] font-semibold text-ink">
                  {item.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Detail Card + Horizontal Scrollable Projects */}
      <div className="flex flex-col gap-6 rounded-[16px] border border-line bg-surface p-6 shadow-control lg:p-8">
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-10">
          <div className="flex flex-col gap-2 lg:col-span-5">
            <p className="text-[13px] font-medium tabular-nums text-accent">
              {selectedLabel} &nbsp;•&nbsp; {active.percentage}% ({active.count}{" "}
              of {active.totalProjects}{" "}
              {active.totalProjects === 1 ? "project" : "projects"})
            </p>
            <h3 className="font-display text-[clamp(1.85rem,3vw,2.75rem)] font-normal leading-[1.12] tracking-[-0.02em] text-ink [overflow-wrap:anywhere]">
              {active.name}
            </h3>
          </div>

          <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2 lg:col-span-7">
            <div>
              <dt className="text-[12px] font-medium text-muted">
                {categoryLabels.length === 1 ? "Category" : "Categories"}
              </dt>
              <dd className="mt-1 text-[14px] font-semibold text-ink">
                {categoryLabels.length > 0 ? categoryLabels.join(", ") : "—"}
              </dd>
            </div>
            <div>
              <dt className="text-[12px] font-medium text-muted">
                {relatedLabel}
              </dt>
              <dd className="mt-1 text-[14px] font-semibold text-ink [overflow-wrap:anywhere]">
                {active.relatedItems.length > 0
                  ? active.relatedItems.join(", ")
                  : "—"}
              </dd>
            </div>
          </dl>
        </div>

        <div className="h-px w-full bg-line" />

        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-4">
            <p className="text-[12px] font-medium text-muted">
              {projectsHeading}
            </p>

            {active.projects.length > 1 ? (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => scrollProjects("prev")}
                  aria-label="Scroll projects left"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-line bg-surface-2/70 text-ink transition-colors hover:border-accent hover:text-accent"
                >
                  <ArrowRightIcon size={14} className="rotate-180" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollProjects("next")}
                  aria-label="Scroll projects right"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-line bg-surface-2/70 text-ink transition-colors hover:border-accent hover:text-accent"
                >
                  <ArrowRightIcon size={14} />
                </button>
              </div>
            ) : null}
          </div>

          <ul
            ref={carouselRef}
            className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2"
          >
            {active.projects.map((project) => (
              <li key={project.id} className="shrink-0">
                <SkillProjectCard project={project} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
