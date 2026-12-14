import Link from "next/link";
import { redirect } from "next/navigation";
import LoginForm from "@/app/login/LoginForm";
import ThemeToggle from "@/components/ThemeToggle";
import { GridHairlines, SectionMarker } from "@/components/WayfarerPrimitives";
import { isAdminEmail } from "@/lib/admin";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const user = await getSessionUser();

  if (user && isAdminEmail(user.email)) {
    redirect("/admin");
  }

  return (
    <main className="relative flex min-h-dvh flex-col overflow-hidden bg-canvas">
      <GridHairlines />

      <div className="relative z-10 mx-auto flex h-20 w-full max-w-[84rem] items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-ink text-[12px] font-bold tracking-tight text-canvas">
            MF
          </span>
          <span className="text-[15px] font-medium text-ink">
            Fikri Al Fathoni
          </span>
        </Link>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Link
            href="/"
            className="text-[14px] font-medium text-ink-soft transition-colors hover:text-ink"
          >
            ← Back
          </Link>
        </div>
      </div>

      <div className="relative z-10 flex flex-1 items-center justify-center px-5 py-10 sm:py-16">
        <div className="w-full max-w-md">
          <div className="mb-4">
            <SectionMarker number="CMS" label="Dashboard access" />
          </div>

          <div className="rounded-[16px] border border-line bg-surface p-6 shadow-wayfarer sm:p-8">
            <h1 className="font-display text-3xl font-normal tracking-tight text-ink">
              Sign in
            </h1>
            <p className="mt-2.5 text-[14px] leading-relaxed text-ink-soft">
              Sign in to manage projects, publications, and profile details in
              the portfolio CMS.
            </p>

            <LoginForm />

            <p className="mt-6 border-t border-line pt-4 text-[12px] text-muted">
              Accounts are created manually by the administrator.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
