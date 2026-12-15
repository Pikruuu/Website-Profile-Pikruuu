import Link from "next/link";
import CardPhoto from "@/components/CardPhoto";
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

function buildTags(props: KartuProps): {
  label: string;
  tags: string[];
} {
  const { techStack, category, marker, periodLabel, evidenceCount } = props;

  if (techStack && techStack.length > 0) {
    return {
      label: "Tech stack",
      tags: techStack.slice(0, 6),
    };
  }

  const isPub = category ? isPublicationCategory(category) : false;
  const tags: string[] = [];
  if (category) tags.push(getCategoryLabel(category));
  if (marker) tags.push(marker);
  if (periodLabel) tags.push(periodLabel);
  if (evidenceCount && evidenceCount > 0) {
    tags.push(
      `${evidenceCount} ${evidenceCount === 1 ? "Attachment" : "Attachments"}`
    );
  } else {
    tags.push(isPub ? "Publication" : "Case study");
  }

  return {
    label: isPub ? "Highlights" : "Scope",
    tags: tags.slice(0, 4),
  };
}

function EditorialJCard(props: KartuProps) {
  const {
    photo,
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

  const formattedNo = `No. ${nomor.padStart(2, "0")}`;
  const categoryLabel = category ? getCategoryLabel(category) : "Project";
  const isPub = category ? isPublicationCategory(category) : false;
  const { label: tagLabel, tags } = buildTags(props);

  const scopeValue =
    marker ?? (featured ? "Featured" : isPub ? "Publication" : "Engineering");
  const statusOrEvidenceLabel =
    evidenceCount && evidenceCount > 0 ? "Evidence" : "Status";
  const statusOrEvidenceValue =
    evidenceCount && evidenceCount > 0
      ? `${evidenceCount} ${evidenceCount === 1 ? "file" : "files"}`
      : statusLabel ?? "Published";

  return (
    <li className="group min-w-0 list-none">
      <Link
        href={href}
        {...externalLinkProps(href)}
        className="block overflow-hidden rounded-[14px] border border-line-dark bg-card-stone text-cream-ink transition-all duration-200 hover:-translate-y-0.5 hover:border-terra-lit/50"
      >
        {/* Top Metadata Strip */}
        <div className="grid grid-cols-2 border-b border-line-dark bg-card-stone-deep sm:grid-cols-4">
          <div className="flex flex-col gap-0.5 px-5 py-3.5 sm:px-6">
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

          <div className="flex flex-col gap-0.5 border-l border-line-dark px-5 py-3.5 sm:px-6">
            <span className="text-[12px] font-medium text-cream-muted">
              Period
            </span>
            <span className="truncate text-[14px] font-medium text-cream-ink">
              {periodLabel ?? "2026"}
            </span>
          </div>

          <div className="flex flex-col gap-0.5 border-t border-line-dark px-5 py-3.5 sm:border-l sm:border-t-0 sm:px-6">
            <span className="text-[12px] font-medium text-cream-muted">
              {isPub ? "Type" : "Scope"}
            </span>
            <span className="truncate text-[14px] font-medium text-cream-ink">
              {scopeValue}
            </span>
          </div>

          <div className="flex flex-col gap-0.5 border-l border-t border-line-dark px-5 py-3.5 sm:border-t-0 sm:px-6">
            <span className="text-[12px] font-medium text-cream-muted">
              {statusOrEvidenceLabel}
            </span>
            <span className="truncate text-[14px] font-medium text-cream-ink">
              {statusOrEvidenceValue}
            </span>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex flex-col justify-between gap-6 p-5 sm:p-6 lg:flex-row lg:items-center lg:gap-8">
          <CardPhoto src={photo} alt={title} />

          <div className="flex min-w-0 flex-1 flex-col gap-2.5">
            <h3 className="font-display text-[clamp(1.5rem,2.2vw,2rem)] font-normal leading-[1.18] tracking-[-0.015em] text-cream-ink transition-colors duration-200 group-hover:text-terra-lit [overflow-wrap:anywhere]">
              {title}
            </h3>

            <p className="max-w-3xl line-clamp-3 text-[15px] leading-[1.6] text-cream-soft [overflow-wrap:anywhere]">
              {deskripsi}
            </p>

            {tags.length > 0 ? (
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className="mr-1 text-[12px] font-medium text-cream-muted">
                  {tagLabel}:
                </span>
                {tags.map((tag, idx) => (
                  <span
                    key={`${tag}-${idx}`}
                    className="inline-flex h-7 items-center rounded-[6px] border border-line-dark bg-card-stone-chip px-2.5 text-[12px] font-medium text-cream-soft"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            ) : null}
          </div>

          <div className="flex shrink-0 items-center justify-between gap-4 border-t border-line-dark pt-4 lg:border-t-0 lg:pt-0">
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
