import Link from "next/link";
import { ArrowRightIcon } from "./WayfarerPrimitives";

interface TombolProps {
  text: string;
  link?: string;
  variant?: "primary" | "secondary" | "dark" | "cream";
  className?: string;
}

const variants = {
  cream: "bg-cream-ink text-[#1B1814] hover:opacity-90",
  primary: "bg-accent text-white dark:text-[#1B1814] hover:opacity-90",
  secondary:
    "border border-line bg-surface text-ink hover:border-line-strong shadow-control",
  dark: "bg-ink text-canvas hover:opacity-90",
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
      className={`group inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full px-5 text-[14px] font-medium transition-[color,background-color,border-color,opacity,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] ${variants[variant]} ${className}`}
    >
      <span>{text}</span>
      <ArrowRightIcon
        size={15}
        className="transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1"
      />
    </Link>
  );
}
