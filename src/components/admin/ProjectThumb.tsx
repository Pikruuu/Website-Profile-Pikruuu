"use client";

import Image from "next/image";
import { useState } from "react";

interface ProjectThumbProps {
  src: string | null;
  alt: string;
}

export default function ProjectThumb({ src, alt }: ProjectThumbProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <span className="flex h-full w-full items-center justify-center px-2 text-center text-[11px] font-medium text-cms-muted">
        {failed ? "Missing file" : "No photo"}
      </span>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={224}
      height={140}
      sizes="(max-width: 640px) 96px, 112px"
      className="h-full w-full object-cover"
      onError={() => setFailed(true)}
    />
  );
}
