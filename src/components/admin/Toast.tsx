"use client";

import { useEffect } from "react";

export type ToastTone = "success" | "error";

interface ToastProps {
  message: string;
  tone: ToastTone;
  onClose: () => void;
}

export default function Toast({ message, tone, onClose }: ToastProps) {
  useEffect(() => {
    const timeout = window.setTimeout(onClose, 4500);

    return () => window.clearTimeout(timeout);
  }, [message, onClose]);

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-4 left-4 right-4 z-[60] flex items-start justify-between gap-3 rounded-[10px] border px-4 py-3 text-[13px] leading-relaxed shadow-wayfarer sm:left-auto sm:w-[22rem] ${
        tone === "error"
          ? "border-cms-danger bg-cms-surface text-cms-danger"
          : "border-cms-line bg-cms-btn text-cms-btn-ink"
      }`}
    >
      <span>{message}</span>
      <button
        type="button"
        onClick={onClose}
        aria-label="Close notification"
        className="shrink-0 cursor-pointer text-base leading-none opacity-70 transition-opacity hover:opacity-100"
      >
        ×
      </button>
    </div>
  );
}
