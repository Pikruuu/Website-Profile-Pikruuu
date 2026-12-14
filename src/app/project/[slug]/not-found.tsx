import Link from "next/link";
import { SectionMarker } from "@/components/WayfarerPrimitives";

export default function ProjectNotFound() {
  return (
    <main className="flex flex-1 items-center justify-center bg-canvas px-5 py-20">
      <div className="w-full max-w-xl rounded-[16px] border border-line bg-surface p-6 shadow-wayfarer sm:p-10">
        <SectionMarker number="404" label="Not found" />
        <h1 className="mt-4 font-display text-3xl font-normal tracking-tight text-ink sm:text-4xl">
          Project not found
        </h1>
        <p className="mt-4 text-[15px] leading-relaxed text-ink-soft">
          This page may have been moved, renamed, or removed from the
          portfolio.
        </p>
        <Link
          href="/project"
          className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-ink px-6 text-[14px] font-medium text-canvas transition-opacity hover:opacity-90"
        >
          View all projects
          <span aria-hidden="true">→</span>
        </Link>
      </div>
    </main>
  );
}
