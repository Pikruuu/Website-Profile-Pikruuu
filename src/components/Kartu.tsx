import Link from "next/link";
import { ArrowRightIcon } from "@/components/WayfarerPrimitives";
import {
  getCategoryLabel,
  isPublicationCategory,
} from "@/lib/projects";
import type { ProjectCategory } from "@/types/project";

interface KartuProps {
  photo: string | null;
  nomor?: string;
  title: string;
  deskripsi: string;
  href: string;
  marker?: string | null;
  category?: ProjectCategory;
  techStack?: string[];
  periodLabel?: string;
  statusLabel?: string;
  featured?: boolean;
  evidenceCount?: number;
  radius?: string;
  border?: string;
}

function isExternalLink(href: string) {
  return /^(https?:)?\/\//i.test(href) || href.startsWith("mailto:");
}

const externalLinkProps = (href: string) =>
  isExternalLink(href)
    ? { target: "_blank", rel: "noopener noreferrer" }
    : {};

function buildArtifactSteps(props: KartuProps): {
  bandLabel: string;
  steps: string[];
} {
  const { techStack, category, marker, periodLabel, evidenceCount } = props;

  if (techStack && techStack.length > 0) {
    return {
      bandLabel: "Stack",
      steps: techStack.slice(0, 4),
    };
  }

  const isPub = category ? isPublicationCategory(category) : false;
  const steps: string[] = [];
  if (category) steps.push(getCategoryLabel(category));
  if (marker) steps.push(marker);
  if (periodLabel) steps.push(periodLabel);
  if (evidenceCount && evidenceCount > 0) {
    steps.push(`${evidenceCount} ${evidenceCount === 1 ? "Attachment" : "Attachments"}`);
  } else {
    steps.push(isPub ? "Publication" : "Case study");
  }

  return {
    bandLabel: isPub ? "Highlights" : "Scope",
    steps: steps.slice(0, 4),
  };
}

function EditorialJCard(props: KartuProps) {
  const {
    nomor = "01",
    title,
    deskripsi,
    href,
    marker,
    category,
    periodLabel,
    statusLabel,
    featured,
    evidenceCount,
  } = props;

  const formattedNo = `No. ${nomor.padStart(3, "0")}`;
  const categoryLabel = category ? getCategoryLabel(category) : "Project";
  const isPub = category ? isPublicationCategory(category) : false;
  const { bandLabel, steps } = buildArtifactSteps(props);

  const cell3Label = isPub ? "Nature" : "Scope";
  const cell3Value =
    marker ?? (featured ? "Featured" : isPub ? "Publication" : "Engineering");
  const cell4Label = evidenceCount && evidenceCount > 0 ? "Evidence" : "Status";
  const cell4Value =
    evidenceCount && evidenceCount > 0
      ? `${evidenceCount} ${evidenceCount === 1 ? "file" : "files"}`
      : statusLabel ?? "Published";

  return (
    <li className="group min-w-0 list-none">
      <Link
        href={href}
        {...externalLinkProps(href)}
        className="block overflow-hidden rounded-[12px] border border-line-dark bg-card-stone text-cream-ink transition-all duration-300 hover:-translate-y-0.5 hover:border-terra-lit/50"
      >
        {/* Top 4-Cell Metadata Strip */}
        <div className="grid grid-cols-2 bg-card-stone-deep sm:grid-cols-4">
          <div className="flex flex-col gap-1 px-5 py-4 sm:px-6">
            <span
              className={`text-[12px] font-medium ${
                featured ? "text-terra-lit" : "text-cream-muted"
              }`}
            >
              {formattedNo}
            </span>
            <span className="truncate text-[14px] font-medium text-cream-ink">
              {categoryLabel}
            </span>
          </div>

          <div className="flex flex-col gap-1 border-l border-line-dark px-5 py-4 sm:px-6">
            <span className="text-[12px] font-medium text-cream-muted">
              Period
            </span>
            <span className="truncate text-[14px] font-medium text-cream-ink">
              {periodLabel ?? "2026"}
            </span>
          </div>

          <div className="flex flex-col gap-1 border-t border-line-dark px-5 py-4 sm:border-l sm:border-t-0 sm:px-6">
            <span className="text-[12px] font-medium text-cream-muted">
              {cell3Label}
            </span>
            <span className="truncate text-[14px] font-medium text-cream-ink">
              {cell3Value}
            </span>
          </div>

          <div className="flex flex-col gap-1 border-l border-t border-line-dark px-5 py-4 sm:border-t-0 sm:px-6">
            <span className="text-[12px] font-medium text-cream-muted">
              {cell4Label}
            </span>
            <span className="truncate text-[14px] font-medium text-cream-ink">
              {cell4Value}
            </span>
          </div>
        </div>

        {/* Middle Artifact / Stack Pipeline Band */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-y border-line-dark bg-card-stone-band px-5 py-4 sm:px-6">
          <span className="text-[13px] font-medium text-cream-muted">
            {bandLabel}
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {steps.map((step, idx) => (
              <span key={`${step}-${idx}`} className="inline-flex items-center gap-2">
                <span className="inline-flex h-8 items-center rounded-[8px] border border-line-dark bg-card-stone-chip px-3 text-[13px] font-medium text-cream-soft">
                  {step}
                </span>
                {idx < steps.length - 1 ? (
                  <ArrowRightIcon
                    size={13}
                    className="text-cream-muted"
                  />
                ) : null}
              </span>
            ))}
          </div>
        </div>

        {/* Bottom Editorial Title + Summary + GoCircle */}
        <div className="grid grid-cols-1 items-center gap-4 p-5 sm:p-6 lg:grid-cols-4 lg:gap-0 lg:p-0">
          <div className="lg:col-span-2 lg:px-6 lg:py-7">
            <h3 className="font-display text-[clamp(1.6rem,2.4vw,2.25rem)] font-normal leading-[1.12] tracking-[-0.02em] text-cream-ink transition-colors duration-200 group-hover:text-terra-lit [overflow-wrap:anywhere]">
              {title}
            </h3>
          </div>

          <div className="lg:px-6 lg:py-6">
            <p className="line-clamp-3 text-[15px] leading-[1.47] text-cream-soft [overflow-wrap:anywhere]">
              {deskripsi}
            </p>
          </div>

          <div className="flex items-center justify-between gap-4 pt-1 lg:justify-end lg:px-6 lg:py-6">
            <span className="text-[14px] font-medium text-cream-ink transition-colors group-hover:text-terra-lit">
              View details
            </span>
            <span
              aria-hidden="true"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line-dark text-cream-ink transition-all duration-200 group-hover:border-cream-ink group-hover:bg-cream-ink group-hover:text-[#1B1814]"
            >
              <ArrowRightIcon size={16} />
            </span>
          </div>
        </div>
      </Link>
    </li>
  );
}

export function KartuTipeCol(props: KartuProps) {
  return <EditorialJCard {...props} />;
}

export function KartuTipeRow(props: KartuProps) {
  return <EditorialJCard {...props} />;
}
