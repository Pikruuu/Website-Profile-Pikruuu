import Link from "next/link";

interface TombolProps {
    text: string;
    link?: string;
    variant?: "primary" | "secondary" | "dark";
    className?: string;
}

const variants = {
    primary: "bg-lime text-obsidian hover:bg-lime-600 shadow-sm hover:shadow-md",
    secondary:
        "border border-line bg-surface text-ink hover:border-lime-600 hover:bg-lime/10",
    dark: "bg-obsidian text-white hover:bg-obsidian-700 shadow-sm hover:shadow-md",
};

export default function Tombol({
    text,
    link = "#",
    variant = "dark",
    className = "",
}: TombolProps) {
    const isExternal = /^https?:\/\//i.test(link);

    return (
        <Link
            href={link}
            target={isExternal ? "_blank" : undefined}
            rel={isExternal ? "noopener noreferrer" : undefined}
            className={`group inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-full px-6 py-3 text-[13px] font-semibold transition-all duration-300 active:translate-y-px ${variants[variant]} ${className}`}
        >
            <span>{text}</span>
            <span
                aria-hidden="true"
                className="transition-transform duration-300 group-hover:translate-x-1"
            >
                →
            </span>
        </Link>
    );
}
