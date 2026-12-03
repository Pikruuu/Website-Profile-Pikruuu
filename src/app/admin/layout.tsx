import Link from "next/link";
import LogoutButton from "@/components/admin/LogoutButton";
import ThemeToggle from "@/components/ThemeToggle";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const user = await requireAdmin();

    return (
        <div className="flex min-h-dvh flex-col bg-canvas">
            <header className="sticky top-0 z-40 border-b border-line bg-canvas/90 backdrop-blur-xl">
                <div className="mx-auto flex w-full max-w-[88rem] flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-8 lg:px-12">
                    <div className="flex min-w-0 items-center gap-3">
                        <Link
                            href="/admin"
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-obsidian text-[13px] font-bold tracking-tight text-white shadow-sm transition-transform duration-300 hover:scale-105"
                        >
                            MF
                        </Link>
                        <div className="min-w-0">
                            <p className="text-[11px] font-bold uppercase tracking-[0.14em]">
                                Dashboard
                            </p>
                            <p className="mt-1 hidden max-w-[20rem] truncate text-[9px] uppercase tracking-[0.12em] text-muted sm:block">
                                {user.email}
                            </p>
                        </div>
                    </div>

                    <nav className="flex flex-wrap items-center gap-2">
                        <Link
                            href="/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-10 items-center justify-center gap-1 rounded-full border border-line bg-surface px-4 py-2 text-[11px] font-semibold text-ink shadow-sm transition-colors hover:border-lime-600"
                        >
                            View site <span aria-hidden="true">↗</span>
                        </Link>
                        <ThemeToggle />
                        <LogoutButton />
                    </nav>
                </div>
            </header>

            <main className="mx-auto w-full max-w-[88rem] flex-1 px-5 py-10 sm:px-8 lg:px-12 lg:py-14">
                {children}
            </main>
        </div>
    );
}
