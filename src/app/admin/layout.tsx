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
    <div className="flex min-h-dvh flex-col bg-cms-canvas text-cms-ink">
      <header className="sticky top-0 z-40 border-b border-cms-line bg-cms-canvas/95 backdrop-blur-md">
        <div className="mx-auto flex h-20 w-full max-w-[84rem] items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
          <Link href="/admin" className="flex min-w-0 items-center gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-cms-btn text-[12px] font-bold tracking-tight text-cms-btn-ink">
              MF
            </span>
            <span className="truncate text-[16px] font-semibold tracking-[-0.01em] text-cms-ink">
              Portfolio CMS
            </span>
          </Link>

          <div
            className="hidden items-center gap-2 text-[13px] font-medium text-cms-ink-soft md:flex"
            title={user.email ?? undefined}
          >
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full bg-cms-sync"
            />
            <span>Supabase synced</span>
          </div>

          <nav className="flex items-center gap-3">
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[14px] font-medium text-cms-ink-soft transition-colors hover:text-cms-ink"
            >
              View site
            </Link>
            <ThemeToggle />
            <LogoutButton />
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[84rem] flex-1 px-5 py-8 sm:px-8 lg:px-12 lg:py-10">
        {children}
      </main>
    </div>
  );
}
