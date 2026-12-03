import Icon from "@/components/Icon";
import type { PortfolioStats } from "@/types/project";

interface SumProjectProps {
    stats: PortfolioStats;
}

export default function SumProject({ stats }: SumProjectProps) {
    const summaries = [
        {
            icon: "projects",
            value: String(stats.projects),
            label: "Projects",
            detail: "Published",
        },
        {
            icon: "publications",
            value: String(stats.publications),
            label: "Publications",
            detail: "Published",
        },
        {
            icon: "technologies",
            value: String(stats.technologies),
            label: "Technologies",
            detail: "Used",
        },
        {
            icon: "calendar",
            value: stats.since,
            label: "Since",
            detail: "Building solutions with dedication",
        },
    ] as const;

    return (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {summaries.map((summary, index) => (
                <div
                    key={summary.icon}
                    className={`flex min-w-0 flex-col justify-between rounded-[24px] border p-5 shadow-sm transition-transform duration-300 hover:-translate-y-1 sm:p-6 ${
                        index === 3
                            ? "border-lime bg-lime text-obsidian shadow-md"
                            : "border-line bg-surface text-ink"
                    }`}
                >
                    <div className="flex items-center justify-between gap-2">
                        <p
                            className={`text-[10px] font-semibold uppercase tracking-[0.16em] ${
                                index === 3 ? "text-obsidian/70" : "text-muted"
                            }`}
                        >
                            {summary.label}
                        </p>
                        <Icon
                            name={summary.icon}
                            size={18}
                            className={index === 3 ? "text-obsidian" : "text-lime-600"}
                        />
                    </div>
                    <p className="mt-5 text-3xl font-bold leading-none tracking-tight sm:mt-6 sm:text-4xl">
                        {summary.value}
                    </p>
                    <p
                        className={`mt-2 text-[11px] leading-snug ${
                            index === 3 ? "text-obsidian/70" : "text-muted"
                        }`}
                    >
                        {summary.detail}
                    </p>
                </div>
            ))}
        </div>
    );
}
