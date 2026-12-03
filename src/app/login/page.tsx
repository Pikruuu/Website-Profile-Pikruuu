import Link from "next/link";
import { redirect } from "next/navigation";
import LoginForm from "@/app/login/LoginForm";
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
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-grid opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent_85%)] [-webkit-mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
            />

            <div className="relative z-10 flex items-center justify-between gap-4 px-5 py-6 sm:px-8">
                <Link href="/" className="flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-obsidian text-[13px] font-bold tracking-tight text-white shadow-sm">
                        MF
                    </span>
                    <span className="text-[12px] font-bold uppercase tracking-[0.12em]">
                        M. Fikri Al Fathoni
                    </span>
                </Link>
                <Link
                    href="/"
                    className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted transition-colors hover:text-lime-600"
                >
                    ← Back
                </Link>
            </div>

            <div className="relative z-10 flex flex-1 items-center justify-center px-5 py-10 sm:py-16">
                <div className="w-full max-w-md">
                    <div className="mb-5 flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.2em] text-muted">
                        <span className="text-lime-600">✦</span>
                        Dashboard access
                        <span className="h-px flex-1 bg-line" />
                    </div>

                    <div className="rounded-[28px] border border-line bg-surface p-6 shadow-lg sm:p-8">
                        <h1 className="text-3xl font-bold tracking-tight">
                            Sign In<span className="text-lime-600">.</span>
                        </h1>
                        <p className="mt-3 text-[13px] leading-relaxed text-muted">
                            Sign in to manage projects and publications in the
                            portfolio.
                        </p>

                        <LoginForm />

                        <p className="mt-6 border-t border-line pt-4 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                            Accounts are created manually by the administrator.
                        </p>
                    </div>
                </div>
            </div>
        </main>
    );
}
