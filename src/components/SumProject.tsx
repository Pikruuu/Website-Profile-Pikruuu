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
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {summaries.map((summary) => (
        <div
          key={summary.label}
          className="flex min-w-0 flex-col justify-between gap-3 rounded-[14px] border border-line bg-surface p-5 shadow-control sm:p-6"
        >
          <p className="text-[13px] font-medium text-muted">{summary.label}</p>
          <p
            className={`font-display text-[36px] font-normal leading-none tracking-[-0.02em] tabular-nums sm:text-[44px] ${
              summary.accent ? "text-accent" : "text-ink"
            }`}
          >
            {summary.value}
          </p>
          <p className="text-[13px] leading-snug text-ink-soft sm:text-[14px]">
            {summary.detail}
          </p>
        </div>
      ))}
    </div>
  );
}
