import Link from "next/link";

const NAV_ITEMS = [
    { href: "/", label: "Home" },
    { href: "/about", label: "About" },
    { href: "/project", label: "Project" },
];

const CONNECT_ITEMS = [
    {
        href: "https://github.com/Pikruuu",
        label: "GitHub",
        external: true,
    },
    {
        href: "https://linkedin.com/in/muhammad-fikri-al-fathoni-6ab0b529a",
        label: "LinkedIn",
        external: true,
    },
    {
        href: "mailto:alfathonimuhammadfikri@gmail.com",
        label: "Email",
        external: false,
    },
];

export default function Footer() {
    const year = new Date().getFullYear();

    return (
        <footer className="bg-canvas px-4 pb-4 sm:px-6 sm:pb-6 lg:px-8 lg:pb-8">
            <div className="relative overflow-hidden rounded-[28px] bg-obsidian px-6 py-12 text-white shadow-md sm:px-10 sm:py-14 lg:px-14">
                <div className="grid gap-10 border-b border-white/10 pb-10 sm:gap-12 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
                    <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-lime-400">
                            <span className="mr-2">✦</span>
                            Have a project in mind?
                        </p>
                        <a
                            href="mailto:alfathonimuhammadfikri@gmail.com"
                            className="mt-5 block text-[clamp(1.1rem,2.4vw,2.25rem)] font-bold leading-tight tracking-tight transition-colors duration-300 hover:text-lime sm:mt-6 [overflow-wrap:anywhere]"
                        >
                            alfathonimuhammadfikri<wbr />@gmail.com
                        </a>
                        <p className="mt-5 max-w-md text-[13px] leading-relaxed text-white/60 sm:mt-6 sm:text-sm">
                            Building IoT, AI/ML, and mobile app solutions with a
                            clean and functional approach.
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-6 sm:gap-8">
                        <div>
                            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/45">
                                Navigation
                            </h3>
                            <ul className="mt-4 flex flex-col gap-1">
                                {NAV_ITEMS.map((item) => (
                                    <li key={item.href}>
                                        <Link
                                            href={item.href}
                                            className="inline-flex min-h-9 items-center text-sm text-white/75 transition-colors hover:text-lime"
                                        >
                                            {item.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div>
                            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/45">
                                Connect
                            </h3>
                            <ul className="mt-4 flex flex-col gap-1">
                                {CONNECT_ITEMS.map((item) => (
                                    <li key={item.label}>
                                        <Link
                                            href={item.href}
                                            target={item.external ? "_blank" : undefined}
                                            rel={
                                                item.external
                                                    ? "noopener noreferrer"
                                                    : undefined
                                            }
                                            className="inline-flex min-h-9 items-center text-sm text-white/75 transition-colors hover:text-lime"
                                        >
                                            {item.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>

                <div className="flex flex-col gap-2 pt-6 text-[10px] uppercase tracking-[0.14em] text-white/45 sm:flex-row sm:items-center sm:justify-between">
                    <p>
                        <Link
                            href="/login"
                            aria-label="Login"
                            className="cursor-default focus-visible:text-lime"
                        >
                            ©
                        </Link>{" "}
                        {year} Muhammad Fikri Al Fathoni. All rights reserved.
                    </p>
                    <p>Built with Next.js &amp; Tailwind CSS</p>
                </div>
            </div>
        </footer>
    );
}
