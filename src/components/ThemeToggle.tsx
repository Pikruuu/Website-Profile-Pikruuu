"use client";

import { useEffect, useState } from "react";

interface ThemeToggleProps {
  className?: string;
  overHero?: boolean;
}

export default function ThemeToggle({
  className = "",
  overHero = false,
}: ThemeToggleProps) {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const sync = () => {
      const stored = localStorage.getItem("theme");
      const initial =
        stored === "light" || stored === "dark"
          ? stored
          : window.matchMedia("(prefers-color-scheme: dark)").matches
            ? "dark"
            : "light";
      document.documentElement.dataset.theme = initial;
      setTheme(initial);
      setReady(true);
    };
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    queueMicrotask(sync);
    media.addEventListener("change", sync);
    window.addEventListener("storage", sync);

    return () => {
      media.removeEventListener("change", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    localStorage.setItem("theme", next);
    setTheme(next);
  }

  const surfaceClass = overHero
    ? "border-cream-ink/20 bg-cream-ink/10 text-cream-ink hover:bg-cream-ink/20"
    : "border-line bg-surface text-ink-soft hover:border-line-strong hover:text-ink shadow-control";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={
        theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
      }
      title={theme === "dark" ? "Light mode (Paper)" : "Dark mode (Night)"}
      className={`inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-[8px] border transition-colors duration-200 ${surfaceClass} ${className}`}
    >
      {ready && theme === "dark" ? (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      ) : (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
        </svg>
      )}
    </button>
  );
}
