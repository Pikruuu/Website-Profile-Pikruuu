import type { PortfolioStats } from "@/types/project";

interface SumProjectProps {
  stats: PortfolioStats;
}

export default function SumProject({ stats }: SumProjectProps) {
  const summaries = [
    {
      label: "Projects",
      value: String(stats.projects),
      detail: "Published works",
      accent: true,
    },
    {
      label: "Publications",
      value: String(stats.publications),
      detail: "Articles & modules",
      accent: false,
    },
    {
      label: "Technologies",
      value: String(stats.technologies),
      detail: "Languages, frameworks & boards",
      accent: false,
    },
    {
      label: "Active since",
      value: stats.since,
      detail: "Telkom University Surabaya",
      accent: false,
    },
  ] as const;

  return (
    <>
      {/* Mobile 2x2 Cards (matches Mobile 01 - Home) */}
      <div className="grid grid-cols-2 gap-3 sm:hidden">
        {summaries.map((summary) => (
          <div
            key={summary.label}
            className="flex min-w-0 flex-col justify-between rounded-[12px] border border-line bg-surface p-4 shadow-control"
          >
            <p className="text-[12px] font-medium text-muted">
              {summary.label}
            </p>
            <p
              className={`mt-2 font-display text-[34px] font-normal leading-none tracking-[-0.02em] ${
                summary.accent ? "text-accent" : "text-ink"
              }`}
            >
              {summary.value}
            </p>
          </div>
        ))}
      </div>

      {/* Desktop / Tablet 4-Column Open Editorial FactsRow */}
      <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-4">
        {summaries.map((summary) => (
          <div
            key={summary.label}
            className="flex min-w-0 flex-col gap-2 py-4 sm:px-6 first:sm:pl-0 last:sm:pr-0 lg:px-6 lg:first:pl-6 lg:last:pr-6"
          >
            <span className="block h-px w-full bg-line" aria-hidden="true" />
            <p className="mt-2 text-[13px] font-medium text-muted">
              {summary.label}
            </p>
            <p
              className={`font-display text-[48px] font-normal leading-[1.08] tracking-[-0.02em] ${
                summary.accent ? "text-accent" : "text-ink"
              }`}
            >
              {summary.value}
            </p>
            <p className="text-[14px] leading-snug text-ink-soft">
              {summary.detail}
            </p>
          </div>
        ))}
      </div>
    </>
  );
}
