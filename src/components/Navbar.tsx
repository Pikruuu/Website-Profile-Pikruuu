"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import ThemeToggle from "./ThemeToggle";

const NAV_ITEMS = [
    { href: "/", label: "Home" },
    { href: "/about", label: "About" },
    { href: "/project", label: "Project" },
];

const EMAIL = "alfathonimuhammadfikri@gmail.com";

export default function Navbar() {
    const pathname = usePathname();
    const [menuOpen, setMenuOpen] = useState(false);

    return (
        <header className="sticky top-0 z-50 border-b border-line/80 bg-canvas/85 backdrop-blur-xl">
            <nav
                className="mx-auto flex h-20 w-full max-w-[88rem] items-center justify-between gap-4 px-5 sm:px-8 lg:px-12"
                aria-label="Main navigation"
            >
                <Link
                    href="/"
                    className="group flex min-w-0 items-center gap-3"
                    onClick={() => setMenuOpen(false)}
                >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-obsidian text-[13px] font-bold tracking-tight text-white shadow-sm transition-transform duration-300 group-hover:scale-105">
                        MF
                    </span>
                    <span className="hidden min-w-0 sm:block">
                        <span className="block truncate text-[12px] font-bold uppercase tracking-[0.12em]">
                            Muhammad Fikri Al Fathoni
                        </span>
                        <span className="mt-0.5 block text-[10px] uppercase tracking-[0.16em] text-muted">
                            IT Student · Developer
                        </span>
                    </span>
                </Link>

                <div className="hidden items-center gap-1 rounded-full bg-obsidian p-1.5 shadow-sm lg:flex">
                    {NAV_ITEMS.map((item) => {
                        const isActive = pathname === item.href;

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                aria-current={isActive ? "page" : undefined}
                                className={`rounded-full px-5 py-2 text-[13px] font-semibold transition-colors duration-300 ${
                                    isActive
                                        ? "bg-lime text-obsidian"
                                        : "text-white/70 hover:text-white"
                                }`}
                            >
                                {item.label}
                            </Link>
                        );
                    })}
                    <span className="flex items-center gap-2 px-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-white/60">
                        <span className="h-1.5 w-1.5 animate-denyut rounded-full bg-lime" />
                        Available 2026
                    </span>
                </div>

                <div className="flex items-center gap-2">
                    <ThemeToggle />
                    <a
                        href={`mailto:${EMAIL}`}
                        className="hidden rounded-full bg-obsidian px-5 py-3 text-[12px] font-semibold text-white shadow-sm transition-all duration-300 hover:bg-obsidian-700 hover:shadow-md sm:inline-flex"
                    >
                        Let&apos;s Contact →
                    </a>
                    <button
                        type="button"
                        className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-line bg-surface text-ink lg:hidden"
                        aria-label={menuOpen ? "Close menu" : "Open menu"}
                        aria-controls="main-navigation"
                        aria-expanded={menuOpen}
                        onClick={() => setMenuOpen((open) => !open)}
                    >
                        <span className="relative block h-3 w-4" aria-hidden="true">
                            <span
                                className={`absolute left-0 top-0 h-0.5 w-4 bg-current transition-transform duration-300 ${
                                    menuOpen ? "translate-y-[5px] rotate-45" : ""
                                }`}
                            />
                            <span
                                className={`absolute left-0 top-[5px] h-0.5 w-4 bg-current transition-opacity duration-300 ${
                                    menuOpen ? "opacity-0" : ""
                                }`}
                            />
                            <span
                                className={`absolute left-0 top-[10px] h-0.5 w-4 bg-current transition-transform duration-300 ${
                                    menuOpen ? "-translate-y-[5px] -rotate-45" : ""
                                }`}
                            />
                        </span>
                    </button>
                </div>
            </nav>

            <div
                id="main-navigation"
                className={`${
                    menuOpen ? "flex" : "hidden"
                } flex-col gap-4 border-t border-line bg-surface px-5 pb-6 pt-4 shadow-md lg:hidden`}
            >
                <div className="flex flex-col gap-1 rounded-[20px] bg-surface-2 p-2">
                    {NAV_ITEMS.map((item) => {
                        const isActive = pathname === item.href;

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setMenuOpen(false)}
                                aria-current={isActive ? "page" : undefined}
                                className={`rounded-full px-4 py-3 text-sm font-semibold transition-colors ${
                                    isActive
                                        ? "bg-lime text-obsidian"
                                        : "text-ink-soft hover:bg-surface"
                                }`}
                            >
                                {item.label}
                            </Link>
                        );
                    })}
                </div>
                <a
                    href={`mailto:${EMAIL}`}
                    className="inline-flex items-center justify-center rounded-full bg-obsidian px-5 py-3 text-sm font-semibold text-white"
                >
                    Let&apos;s Contact →
                </a>
            </div>
        </header>
    );
}
