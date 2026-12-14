"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import ThemeToggle from "./ThemeToggle";
import { ArrowRightIcon } from "./WayfarerPrimitives";

const NAV_ITEMS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/project", label: "Project" },
];

const EMAIL = "alfathonimuhammadfikri@gmail.com";

export default function Navbar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const isHome = pathname === "/";

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const overHero = isHome && !scrolled && !menuOpen;

  const headerClass = isHome
    ? overHero
      ? "fixed inset-x-0 top-0 z-50 bg-transparent transition-colors duration-300"
      : "fixed inset-x-0 top-0 z-50 border-b border-line-dark bg-night/90 backdrop-blur-xl transition-colors duration-300"
    : "sticky top-0 z-50 border-b border-line bg-canvas/90 backdrop-blur-xl transition-colors duration-300";

  const darkHeaderSurface = isHome;

  return (
    <header className={headerClass}>
      <nav
        className="mx-auto flex h-20 w-full max-w-[84rem] items-center justify-between gap-4 px-5 sm:px-8 lg:px-12"
        aria-label="Main navigation"
      >
        <Link
          href="/"
          className="group flex min-w-0 items-center gap-3"
          onClick={() => setMenuOpen(false)}
        >
          <span
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] text-[12px] font-bold tracking-tight transition-transform duration-200 group-hover:scale-105 ${
              darkHeaderSurface
                ? "bg-cream-ink text-[#1B1814]"
                : "bg-ink text-canvas"
            }`}
          >
            MF
          </span>
          <span
            className={`truncate font-body text-[15px] font-medium tracking-[-0.01em] ${
              darkHeaderSurface ? "text-cream-ink" : "text-ink"
            }`}
          >
            <span className="sm:hidden">Fikri</span>
            <span className="hidden sm:inline">Fikri Al Fathoni</span>
          </span>
        </Link>

        <div className="hidden items-center gap-8 lg:flex">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`relative py-1 text-[15px] font-medium transition-colors duration-200 ${
                  isActive
                    ? darkHeaderSurface
                      ? "text-cream-ink"
                      : "text-ink"
                    : darkHeaderSurface
                      ? "text-cream-soft/80 hover:text-cream-ink"
                      : "text-ink-soft hover:text-ink"
                }`}
              >
                {item.label}
                {isActive ? (
                  <span
                    aria-hidden="true"
                    className={`absolute bottom-0 left-1/2 h-[2px] w-7 -translate-x-1/2 rounded-full ${
                      darkHeaderSurface ? "bg-terra-lit" : "bg-accent"
                    }`}
                  />
                ) : null}
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <span
            className={`hidden items-center gap-2 text-[13px] font-medium md:inline-flex ${
              darkHeaderSurface ? "text-cream-soft" : "text-ink-soft"
            }`}
          >
            <span
              className={`h-2 w-2 animate-denyut rounded-full ${
                darkHeaderSurface ? "bg-[#4CC38A]" : "bg-status-ok"
              }`}
            />
            Available
          </span>

          <ThemeToggle overHero={darkHeaderSurface} />

          <button
            type="button"
            className={`inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-[8px] border transition-colors lg:hidden ${
              darkHeaderSurface
                ? "border-cream-ink/20 bg-cream-ink/10 text-cream-ink hover:bg-cream-ink/20"
                : "border-line bg-surface-2 text-ink hover:border-line-strong"
            }`}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-controls="main-navigation"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? (
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M3 3l10 10M13 3L3 13" />
              </svg>
            ) : (
              <svg
                width="16"
                height="12"
                viewBox="0 0 16 12"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M0 1h16M0 11h16" />
              </svg>
            )}
          </button>

          <a
            href={`mailto:${EMAIL}`}
            className={`inline-flex h-9 items-center justify-center gap-2 rounded-full px-4 text-[14px] font-medium transition-opacity duration-200 hover:opacity-90 ${
              darkHeaderSurface
                ? "bg-cream-ink text-[#1B1814]"
                : "bg-ink text-canvas"
            }`}
          >
            <span>Contact</span>
            <ArrowRightIcon size={15} className="hidden sm:block" />
          </a>
        </div>
      </nav>

      <div
        id="main-navigation"
        className={`${
          menuOpen ? "block" : "hidden"
        } border-t border-line bg-surface px-5 py-4 shadow-wayfarer lg:hidden`}
      >
        <div className="mx-auto flex max-w-[84rem] flex-col gap-1">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                aria-current={isActive ? "page" : undefined}
                className={`flex items-center justify-between rounded-[8px] px-3.5 py-2.5 text-[15px] font-medium transition-colors ${
                  isActive
                    ? "bg-surface-2 text-ink"
                    : "text-ink-soft hover:bg-surface-2/60 hover:text-ink"
                }`}
              >
                <span>{item.label}</span>
                {isActive ? (
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-accent"
                  />
                ) : null}
              </Link>
            );
          })}
          <Link
            href="/admin"
            onClick={() => setMenuOpen(false)}
            className="flex items-center justify-between rounded-[8px] px-3.5 py-2.5 text-[15px] font-medium text-ink-soft transition-colors hover:bg-surface-2/60 hover:text-ink"
          >
            <span>Dashboard CMS</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
