import Image from "next/image";
import Link from "next/link";

interface KartuProps {
    photo: string | null;
    nomor?: string;
    title: string;
    deskripsi: string;
    href: string;
    marker?: string | null;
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

export function KartuTipeCol({
    photo,
    nomor,
    title,
    href,
    deskripsi,
    marker,
    radius = "rounded-[24px]",
    border = "border-line",
}: KartuProps) {
    return (
        <li className="group min-w-0">
            <Link
                href={href}
                {...externalLinkProps(href)}
                className={`flex h-full flex-col border bg-surface p-3 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md ${border} ${radius}`}
            >
                <div className="relative overflow-hidden rounded-[16px] bg-surface-2">
                    {photo ? (
                        <Image
                            src={photo}
                            alt={title}
                            width={600}
                            height={600}
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                            className="aspect-[4/3] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                        />
                    ) : (
                        <div className="aspect-[4/3] w-full" />
                    )}
                    {nomor ? (
                        <span className="absolute left-3 top-3 rounded-full bg-lime px-2.5 py-1 text-[10px] font-bold text-obsidian">
                            {nomor}
                        </span>
                    ) : null}
                    <span
                        aria-hidden="true"
                        className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-obsidian text-[13px] text-white shadow-sm transition-colors duration-300 group-hover:bg-lime group-hover:text-obsidian"
                    >
                        ↗
                    </span>
                </div>

                <div className="flex flex-1 flex-col gap-2 px-1 pb-1 pt-4">
                    {marker ? (
                        <span className="w-fit rounded-full bg-lime/20 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-lime-600">
                            {marker}
                        </span>
                    ) : null}
                    <h3 className="min-w-0 text-lg font-bold leading-snug transition-colors duration-300 group-hover:text-lime-600 [overflow-wrap:anywhere]">
                        {title}
                    </h3>
                    <p className="text-[13px] leading-relaxed text-muted [overflow-wrap:anywhere]">
                        {deskripsi}
                    </p>
                </div>
            </Link>
        </li>
    );
}

export function KartuTipeRow({
    photo,
    nomor,
    title,
    href,
    deskripsi,
    marker,
    radius = "rounded-[24px]",
    border = "border-line",
}: KartuProps) {
    return (
        <li className="min-w-0">
            <Link
                href={href}
                {...externalLinkProps(href)}
                className={`group flex min-w-0 items-center gap-3 border bg-surface p-3 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md sm:gap-5 sm:p-4 ${border} ${radius}`}
            >
                <span className="hidden w-8 shrink-0 text-center text-xs font-bold text-lime-600 sm:block">
                    {nomor}
                </span>
                <div className="w-20 shrink-0 overflow-hidden rounded-[14px] bg-surface-2 sm:w-44">
                    {photo ? (
                        <Image
                            src={photo}
                            alt={title}
                            width={320}
                            height={320}
                            sizes="(max-width: 640px) 30vw, 20vw"
                            className="aspect-[4/3] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                        />
                    ) : (
                        <div className="aspect-[4/3] w-full" />
                    )}
                </div>
                <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                        <h3 className="min-w-0 text-base font-bold leading-snug transition-colors duration-300 group-hover:text-lime-600 sm:text-lg [overflow-wrap:anywhere]">
                            {title}
                        </h3>
                        {marker ? (
                            <span className="hidden shrink-0 rounded-full bg-lime/20 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-lime-600 md:inline-flex">
                                {marker}
                            </span>
                        ) : null}
                    </div>
                    <p className="mt-1.5 max-w-2xl text-[12px] leading-relaxed text-muted sm:text-[13px] [overflow-wrap:anywhere]">
                        {deskripsi}
                    </p>
                    {marker ? (
                        <span className="mt-2 inline-flex rounded-full bg-lime/20 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-lime-600 md:hidden">
                            {marker}
                        </span>
                    ) : null}
                </div>
                <span
                    aria-hidden="true"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface-2 text-sm transition-colors duration-300 group-hover:bg-lime group-hover:text-obsidian"
                >
                    ↗
                </span>
            </Link>
        </li>
    );
}
