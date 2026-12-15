"use client";

import Image from "next/image";
import { useState } from "react";

interface CardPhotoProps {
  src: string | null;
  alt: string;
}

export default function CardPhoto({ src, alt }: CardPhotoProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return null;
  }

  return (
    <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-[8px] border border-line-dark bg-card-stone-chip lg:w-64">
      <Image
        src={src}
        alt={alt}
        fill
        sizes="(max-width: 1024px) 100vw, 256px"
        className="object-cover"
        onError={() => setFailed(true)}
      />
    </div>
  );
}
