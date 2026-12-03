"use client";

import { usePathname } from "next/navigation";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";

export default function SiteChrome({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();
    const hideChrome =
        pathname === "/login" ||
        pathname === "/cv" ||
        pathname.startsWith("/admin");

    if (hideChrome) {
        return <>{children}</>;
    }

    return (
        <div className="flex min-h-dvh flex-col">
            <a
                href="#konten"
                className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-obsidian focus:px-5 focus:py-3 focus:text-xs focus:font-semibold focus:text-white"
            >
                Skip to content
            </a>
            <Navbar />
            <div id="konten" className="flex flex-1 flex-col">
                {children}
            </div>
            <Footer />
        </div>
    );
}
