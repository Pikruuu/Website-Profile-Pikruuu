import Link from "next/link";
import type { ReactNode } from "react";

export function SectionStar({ className = "text-accent" }: { className?: string }) {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 12 12"
      fill="currentColor"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <path d="M6 0L7.32 4.68L12 6L7.32 7.32L6 12L4.68 7.32L0 6L4.68 4.68Z" />
    </svg>
  );
}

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
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 left-1/2 w-full max-w-[84rem] -translate-x-1/2 px-5 sm:px-8 lg:px-12"
    >
      <div className="relative h-full w-full">
        <span className="absolute inset-y-0 left-0 w-px bg-line" />
        <span className="absolute inset-y-0 left-1/4 hidden w-px bg-line lg:block" />
        <span className="absolute inset-y-0 left-1/2 w-px bg-line" />
        <span className="absolute inset-y-0 left-3/4 hidden w-px bg-line lg:block" />
        <span className="absolute inset-y-0 right-0 w-px bg-line" />
      </div>
    </div>
  );
}

export function SectionMarker({
  number,
  label,
}: {
  number: string;
  label: string;
}) {
  return (
    <div className="inline-flex items-center gap-2 text-[12px] font-medium leading-4">
      <SectionStar />
      <span className="font-semibold text-accent">{number}</span>
      <span className="text-ink-soft">{label}</span>
    </div>
  );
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
  number: string;
  label: string;
  title: string;
  titleAs?: "h1" | "h2";
  titleId?: string;
  description?: string;
  action?: ReactNode;
}

export function SectionHead({
  number,
  label,
  title,
  titleAs = "h2",
  titleId,
  description,
  action,
}: SectionHeadProps) {
  const HeadingTag = titleAs;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-4 lg:gap-0">
      <div className="lg:pr-6">
        <SectionMarker number={number} label={label} />
      </div>

      <div className="lg:col-span-2 lg:px-6">
        <HeadingTag
          id={titleId}
          className="font-display text-[clamp(2rem,3.4vw,3rem)] font-normal leading-[1.08] tracking-[-0.02em] text-ink"
        >
          {title}
        </HeadingTag>
      </div>

      <div className="flex flex-col gap-4 lg:pl-6">
        {description ? (
          <p className="text-[15px] leading-[1.47] text-ink-soft">
            {description}
          </p>
        ) : null}
        {action}
      </div>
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
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[56%] w-full sm:h-[66%]"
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
      className="pointer-events-none absolute inset-x-0 bottom-0 h-[110px] w-full sm:h-[148px]"
    >
      <path
        d="M0 38.5 C201.6 14.8 345.6 44.4 547.2 23.7 C662.4 11.8 720 0 806.4 0 C921.6 0 1065.6 35.5 1238.4 20.7 C1339.2 11.8 1396.8 23.7 1440 17.8 L1440 148 L0 148 Z"
        fill="#1D1814"
      />
    </svg>
  );
}
