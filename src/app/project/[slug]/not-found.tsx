import Link from "next/link";

export default function ProjectNotFound() {
    return (
        <main className="flex flex-1 items-center justify-center px-5 py-20">
            <div className="w-full max-w-xl rounded-[28px] border border-line bg-surface p-6 shadow-md sm:p-10">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted">
                    <span className="mr-2 text-lime-600">✦</span>
                    404 / Not found
                </p>
                <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
                    Project not found<span className="text-lime-600">.</span>
                </h1>
                <p className="mt-4 text-[13px] leading-relaxed text-muted sm:text-sm">
                    This page may have been moved, renamed, or removed from the
                    portfolio.
                </p>
                <Link
                    href="/project"
                    className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-obsidian px-6 py-3 text-[12px] font-semibold text-white transition-colors hover:bg-lime hover:text-obsidian"
                >
                    View all projects
                    <span aria-hidden="true">→</span>
                </Link>
            </div>
        </main>
    );
}
