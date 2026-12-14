"use client";

export default function CvPrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-full bg-neutral-900 px-5 text-[13px] font-medium text-white transition-colors hover:bg-neutral-700"
    >
      Print / Save PDF
      <span aria-hidden="true">↗</span>
    </button>
  );
}
