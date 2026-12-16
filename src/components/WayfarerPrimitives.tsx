import Link from "next/link";
import type { ReactNode } from "react";

export function ArrowRightIcon({
  size = 16,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <path d="M2.5 8h11" />
      <path d="m9 2.5 5.5 5.5L9 13.5" />
    </svg>
  );
}

export function ArrowUpIcon({
  size = 16,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <path d="M8 13.5v-11" />
      <path d="M2.5 8 8 2.5 13.5 8" />
    </svg>
  );
}

export function GridHairlines() {
  return null;
}

export function UnderlinedLink({
  href,
  children,
  external = false,
  tone = "default",
  className = "",
}: {
  href: string;
  children: ReactNode;
  external?: boolean;
  tone?: "default" | "light" | "accent";
  className?: string;
}) {
  const toneClass =
    tone === "light"
      ? "text-cream-ink border-cream-ink/70 hover:text-terra-lit hover:border-terra-lit"
      : tone === "accent"
        ? "text-accent border-accent hover:opacity-80"
        : "text-ink border-ink/75 hover:text-accent hover:border-accent";

  return (
    <Link
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      className={`group inline-flex w-fit items-center gap-2 border-b pb-1 text-[14px] font-medium transition-colors duration-200 ${toneClass} ${className}`}
    >
      <span>{children}</span>
      <ArrowRightIcon
        size={15}
        className="transition-transform duration-200 group-hover:translate-x-1"
      />
    </Link>
  );
}

interface SectionHeadProps {
  title: string;
  titleAs?: "h1" | "h2";
  size?: "main" | "section" | "sub";
  titleId?: string;
  action?: ReactNode;
}

export function SectionHead({
  title,
  titleAs = "h2",
  size,
  titleId,
  action,
}: SectionHeadProps) {
  const HeadingTag = titleAs;
  const resolvedSize = size ?? (titleAs === "h1" ? "main" : "section");

  const headingSizeClass =
    resolvedSize === "main"
      ? "text-[clamp(2.35rem,3.8vw,3.35rem)] leading-[1.08] tracking-[-0.025em]"
      : resolvedSize === "sub"
        ? "text-[clamp(1.35rem,2vw,1.75rem)] leading-[1.2] tracking-[-0.015em]"
        : "text-[clamp(1.85rem,3vw,2.6rem)] leading-[1.12] tracking-[-0.02em]";

  const wrapperPadding = resolvedSize === "sub" ? "pb-4" : "pb-5";

  return (
    <div
      className={`flex flex-col gap-3 border-b border-line ${wrapperPadding} sm:flex-row sm:items-end sm:justify-between sm:gap-8`}
    >
      <HeadingTag
        id={titleId}
        className={`font-display font-normal text-ink ${headingSizeClass}`}
      >
        {title}
      </HeadingTag>

      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export function HeroMountains() {
  return (
    <>
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 500"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[56%] w-full sm:h-[64%]"
      >
        <path
          d="M0 130 C201.6 50 345.6 150 547.2 80 C662.4 40 720 0 806.4 0 C921.6 0 1065.6 120 1238.4 70 C1339.2 40 1396.8 80 1440 60 L1440 500 L0 500 Z"
          fill="var(--hero-far-ridge)"
        />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 350"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[40%] w-full sm:h-[46%]"
      >
        <path
          d="M0 91 C201.6 35 345.6 105 547.2 56 C662.4 28 720 0 806.4 0 C921.6 0 1065.6 84 1238.4 49 C1339.2 28 1396.8 56 1440 42 L1440 350 L0 350 Z"
          fill="var(--hero-near-ridge)"
        />
      </svg>
    </>
  );
}

export function FooterRidge() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 148"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-x-0 bottom-0 h-[112px] w-full sm:h-[148px]"
    >
      <path
        d="M0 38.5 C201.6 14.8 345.6 44.4 547.2 23.7 C662.4 11.8 720 0 806.4 0 C921.6 0 1065.6 35.5 1238.4 20.7 C1339.2 11.8 1396.8 23.7 1440 17.8 L1440 148 L0 148 Z"
        fill="var(--night)"
      />
    </svg>
  );
}
