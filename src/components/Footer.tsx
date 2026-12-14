"use client";

import Link from "next/link";
import { ArrowUpIcon, FooterRidge } from "./WayfarerPrimitives";

const NAV_ITEMS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/project", label: "Project" },
  { href: "/admin", label: "Dashboard CMS" },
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
  {
    href: "https://telkomuniversity.ac.id/",
    label: "Telkom University",
    external: true,
  },
];

const DOMAIN_ITEMS = [
  { href: "/project?project=data", label: "Computer vision" },
  { href: "/project?project=iot%2Frobotic", label: "IoT & robotics" },
  { href: "/project?project=web", label: "Web apps" },
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-night text-cream-ink">
      {/* Mountain Horizon Wordmark Band */}
      <div
        className="relative flex h-[210px] items-start justify-center overflow-hidden sm:h-[260px]"
        style={{
          background:
            "linear-gradient(180deg, #1D1814 0%, #2B2A4A 50%, #5A332A 100%)",
        }}
      >
        <p
          aria-hidden="true"
          className="mt-4 select-none font-display text-[clamp(5.5rem,13vw,10.25rem)] font-normal leading-none tracking-[-0.04em] text-cream-ink/90"
        >
          Fikri
        </p>
        <FooterRidge />
      </div>

      {/* Main Footer Grid */}
      <div className="mx-auto w-full max-w-[84rem] px-5 pb-8 pt-10 sm:px-8 lg:px-12 lg:pt-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-3">
            <p className="font-display text-[26px] font-normal leading-tight tracking-[-0.02em] text-cream-ink">
              Fikri Al Fathoni
            </p>
            <p className="mt-3 max-w-xs text-[14px] leading-[1.5] text-cream-muted">
              Computer vision, embedded IoT, and web software from Surabaya.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-5">
            <div>
              <h3 className="text-[13px] font-medium text-terra-lit">
                Navigation
              </h3>
              <ul className="mt-3 flex flex-col gap-2">
                {NAV_ITEMS.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-[14px] text-cream-soft transition-colors hover:text-cream-ink"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-[13px] font-medium text-terra-lit">
                Connect
              </h3>
              <ul className="mt-3 flex flex-col gap-2">
                {CONNECT_ITEMS.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      target={item.external ? "_blank" : undefined}
                      rel={
                        item.external ? "noopener noreferrer" : undefined
                      }
                      className="text-[14px] text-cream-soft transition-colors hover:text-cream-ink"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-[13px] font-medium text-terra-lit">
                Domains
              </h3>
              <ul className="mt-3 flex flex-col gap-2">
                {DOMAIN_ITEMS.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className="text-[14px] text-cream-soft transition-colors hover:text-cream-ink"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="lg:col-span-4">
            <p className="text-[15px] font-medium text-cream-ink">
              Get in touch for research or project work
            </p>
            <div className="mt-3 flex items-center justify-between gap-2 rounded-full border border-cream-ink/10 bg-card-stone-chip py-1 pl-4 pr-1">
              <span className="truncate text-[13px] text-cream-muted">
                alfathonimuhammadfikri@gmail.com
              </span>
              <a
                href="mailto:alfathonimuhammadfikri@gmail.com"
                className="inline-flex h-9 shrink-0 items-center justify-center rounded-full bg-cream-ink px-4 text-[13px] font-semibold text-[#1B1814] transition-opacity hover:opacity-90"
              >
                Send
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Hairline Bar */}
        <div className="mt-10 flex flex-col gap-3 border-t border-cream-ink/10 pt-5 text-[13px] text-cream-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            <Link
              href="/login"
              aria-label="Login"
              className="cursor-default transition-colors hover:text-cream-ink"
            >
              ©
            </Link>{" "}
            {year} Muhammad Fikri Al Fathoni
          </p>

          <p className="text-cream-muted">Next.js &amp; Tailwind</p>

          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="inline-flex w-fit cursor-pointer items-center gap-2 text-[13px] font-medium text-cream-ink transition-colors hover:text-terra-lit"
          >
            <span>Back to top</span>
            <ArrowUpIcon size={15} />
          </button>
        </div>
      </div>
    </footer>
  );
}
