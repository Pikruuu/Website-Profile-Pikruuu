"use client";

import { useState } from "react";

interface TechMeta {
  short: string;
  title: string;
  tag: string;
  level: number;
  summary: string;
  domain: string;
  stack: string;
  environment: string;
  project: string;
}

const TECH_METADATA: Record<string, Partial<TechMeta>> = {
  "computer vision": {
    short: "CV",
    title: "Computer Vision",
    tag: "AI",
    level: 92,
    summary:
      "Real-time object recognition and scene narration pipeline powering VoxSight AI Smart Glasses for visually impaired learners.",
    domain: "AI & Vision",
    stack: "Python, TensorFlow",
    environment: "Raspberry Pi",
    project: "VoxSight AI",
  },
  css: {
    short: "CSS",
    title: "CSS",
    tag: "UI",
    level: 90,
    summary:
      "Editorial layout systems, custom design tokens, responsive grids, and accessible focus-visible styling across web apps.",
    domain: "Frontend",
    stack: "CSS3, Grid, Flex",
    environment: "Browser",
    project: "Website Profile",
  },
  "next.js": {
    short: "Next.js",
    title: "Next.js",
    tag: "Web",
    level: 94,
    summary:
      "App Router full-stack applications with server components, server actions, dynamic metadata, and ISR caching.",
    domain: "Full-stack",
    stack: "React, TypeScript",
    environment: "Node.js / Edge",
    project: "Website Profile",
  },
  "node.js": {
    short: "Node",
    title: "Node.js",
    tag: "API",
    level: 88,
    summary:
      "Server-side APIs, validation pipelines, and build tooling connecting frontend clients to databases and storage.",
    domain: "Backend",
    stack: "Node, TypeScript",
    environment: "Server",
    project: "Web Platforms",
  },
  node: {
    short: "Node",
    title: "Node.js",
    tag: "API",
    level: 88,
    summary:
      "Server-side APIs, validation pipelines, and build tooling connecting frontend clients to databases and storage.",
    domain: "Backend",
    stack: "Node, TypeScript",
    environment: "Server",
    project: "Web Platforms",
  },
  python: {
    short: "Python",
    title: "Python",
    tag: "ML",
    level: 96,
    summary:
      "Primary language for machine learning, computer vision inference, edge device scripting, and data processing.",
    domain: "AI & Data",
    stack: "Python, OpenCV",
    environment: "Linux / Pi",
    project: "VoxSight AI",
  },
  "raspberry pi": {
    short: "RPi",
    title: "Raspberry Pi",
    tag: "IoT",
    level: 86,
    summary:
      "Edge computing hardware running camera capture, quantized inference, and audio feedback in wearable prototypes.",
    domain: "IoT & Edge",
    stack: "Raspberry Pi OS",
    environment: "Embedded",
    project: "VoxSight AI",
  },
  scss: {
    short: "SCSS",
    title: "SCSS",
    tag: "Style",
    level: 84,
    summary:
      "Modular Sass partials, mixins, and scalable theme variables for structured component styling.",
    domain: "Frontend",
    stack: "Sass / SCSS",
    environment: "Web Build",
    project: "UI Systems",
  },
  supabase: {
    short: "Supabase",
    title: "Supabase",
    tag: "DB",
    level: 90,
    summary:
      "Postgres database, row-level security, auth sessions, and media storage powering the portfolio CMS.",
    domain: "Backend / DB",
    stack: "Postgres, Auth",
    environment: "Cloud",
    project: "Website Profile",
  },
  "tailwind css": {
    short: "Tailwind",
    title: "Tailwind CSS",
    tag: "CSS",
    level: 95,
    summary:
      "Utility-first styling with custom theme variables for rapid, consistent, responsive interfaces.",
    domain: "Frontend",
    stack: "Tailwind v4",
    environment: "PostCSS",
    project: "Website Profile",
  },
  tailwind: {
    short: "Tailwind",
    title: "Tailwind CSS",
    tag: "CSS",
    level: 95,
    summary:
      "Utility-first styling with custom theme variables for rapid, consistent, responsive interfaces.",
    domain: "Frontend",
    stack: "Tailwind v4",
    environment: "PostCSS",
    project: "Website Profile",
  },
  tensorflow: {
    short: "TensorFlow",
    title: "TensorFlow",
    tag: "DL",
    level: 89,
    summary:
      "Training and optimizing lightweight neural networks and object detection models for real-time edge deployment.",
    domain: "Deep Learning",
    stack: "TF / TFLite",
    environment: "Edge / GPU",
    project: "VoxSight AI",
  },
  "vue.js": {
    short: "Vue",
    title: "Vue.js",
    tag: "Web",
    level: 82,
    summary:
      "Reactive component interfaces and single-page web dashboards with clean state composition.",
    domain: "Frontend",
    stack: "Vue 3, Vite",
    environment: "Browser",
    project: "Web Apps",
  },
  vue: {
    short: "Vue",
    title: "Vue.js",
    tag: "Web",
    level: 82,
    summary:
      "Reactive component interfaces and single-page web dashboards with clean state composition.",
    domain: "Frontend",
    stack: "Vue 3, Vite",
    environment: "Browser",
    project: "Web Apps",
  },
  typescript: {
    short: "TS",
    title: "TypeScript",
    tag: "Code",
    level: 91,
    summary:
      "Type-safe full-stack application logic, schema validation with Zod, and reliable UI components.",
    domain: "Engineering",
    stack: "TypeScript, Zod",
    environment: "Full-stack",
    project: "Website Profile",
  },
  react: {
    short: "React",
    title: "React",
    tag: "UI",
    level: 92,
    summary:
      "Component-driven user interfaces with server/client composition and accessible state transitions.",
    domain: "Frontend",
    stack: "React 19",
    environment: "Browser / SSR",
    project: "Website Profile",
  },
};

function resolveMeta(name: string, index: number): TechMeta {
  const key = name.trim().toLowerCase();
  const preset = TECH_METADATA[key];
  const fallbackLevels = [90, 88, 92, 86, 94, 85, 84, 89, 91, 87, 83];

  return {
    short:
      preset?.short ?? (name.length > 10 ? name.slice(0, 9).trim() : name),
    title: preset?.title ?? name,
    tag: preset?.tag ?? "Tech",
    level: preset?.level ?? fallbackLevels[index % fallbackLevels.length],
    summary:
      preset?.summary ??
      `${name} used in research prototypes, production web tools, and engineering projects.`,
    domain: preset?.domain ?? "Engineering",
    stack: preset?.stack ?? name,
    environment: preset?.environment ?? "Production",
    project: preset?.project ?? "Portfolio",
  };
}

export default function ToolkitBoard({
  technologies,
}: {
  technologies: string[];
}) {
  const items = technologies.map((tech, idx) => resolveMeta(tech, idx));
  const [selectedIndex, setSelectedIndex] = useState(0);
  const active = items[selectedIndex] ?? items[0];

  if (!active) {
    return null;
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Mobile 2-column selectable chip grid */}
      <ul className="grid grid-cols-2 gap-3 md:hidden">
        {items.map((item, idx) => {
          const isSelected = idx === selectedIndex;
          return (
            <li key={`${item.title}-${idx}`}>
              <button
                type="button"
                onClick={() => setSelectedIndex(idx)}
                aria-pressed={isSelected}
                className={`flex h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-[8px] border px-4 text-[13px] font-medium transition-colors ${
                  isSelected
                    ? "border-accent bg-surface text-ink shadow-control"
                    : "border-line bg-surface/60 text-ink-soft"
                }`}
              >
                <span className="truncate">{item.title}</span>
                <span
                  className={`shrink-0 text-[12px] tabular-nums ${
                    isSelected ? "font-semibold text-accent" : "text-muted"
                  }`}
                >
                  {item.level}%
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {/* Desktop Standing Bar Chart Board */}
      <div className="hidden overflow-hidden rounded-[16px] border border-line bg-surface/40 md:block">
        <div className="grid grid-cols-4 divide-x divide-line sm:grid-cols-6 lg:grid-cols-11">
          {items.map((item, idx) => {
            const isSelected = idx === selectedIndex;
            return (
              <button
                key={`${item.title}-${idx}`}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                aria-pressed={isSelected}
                className={`group flex h-[236px] cursor-pointer flex-col items-center justify-between px-2 py-4 transition-colors duration-200 ${
                  isSelected ? "bg-surface" : "hover:bg-surface/70"
                }`}
              >
                <span
                  className={`text-[12px] font-semibold tabular-nums ${
                    isSelected ? "text-accent" : "text-ink"
                  }`}
                >
                  {item.level}%
                </span>

                <div className="flex h-[118px] w-5 items-end overflow-hidden rounded-[4px] bg-surface-2">
                  <span
                    className={`block w-full transition-[background-color,height] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isSelected
                        ? "bg-accent"
                        : "bg-muted/80 group-hover:bg-ink-soft"
                    }`}
                    style={{ height: `${item.level}%` }}
                  />
                </div>

                <div className="flex flex-col items-center gap-0.5 text-center">
                  <span className="max-w-full truncate text-[13px] font-semibold text-ink">
                    {item.short}
                  </span>
                  <span className="text-[12px] text-muted">{item.tag}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Technology Detail Card */}
      <div className="grid grid-cols-1 items-center gap-6 rounded-[16px] border border-line bg-surface p-6 shadow-control lg:grid-cols-12 lg:gap-10 lg:p-8">
        <div className="flex flex-col gap-2 lg:col-span-5">
          <p className="text-[13px] font-medium tabular-nums text-accent">
            Selected skill &nbsp;•&nbsp; {active.level}% proficiency
          </p>
          <h3 className="font-display text-[clamp(1.85rem,3vw,2.75rem)] font-normal leading-[1.12] tracking-[-0.02em] text-ink">
            {active.title}
          </h3>
        </div>

        <div className="flex flex-col gap-5 lg:col-span-7">
          <p className="text-[15px] leading-[1.6] text-ink-soft">
            {active.summary}
          </p>
          <div className="h-px w-full bg-line" />
          <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
            <div>
              <dt className="text-[12px] font-medium text-muted">Domain</dt>
              <dd className="mt-1 text-[14px] font-semibold text-ink">
                {active.domain}
              </dd>
            </div>
            <div>
              <dt className="text-[12px] font-medium text-muted">Stack</dt>
              <dd className="mt-1 text-[14px] font-semibold text-ink">
                {active.stack}
              </dd>
            </div>
            <div>
              <dt className="text-[12px] font-medium text-muted">Target</dt>
              <dd className="mt-1 text-[14px] font-semibold text-ink">
                {active.environment}
              </dd>
            </div>
            <div>
              <dt className="text-[12px] font-medium text-muted">Project</dt>
              <dd className="mt-1 text-[14px] font-semibold text-ink">
                {active.project}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}
