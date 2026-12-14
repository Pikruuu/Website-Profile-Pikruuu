interface KapsulProps {
  deskripsi: string;
}

export default function Kapsul({ deskripsi }: KapsulProps) {
  return (
    <span className="inline-flex h-8 w-fit items-center rounded-[8px] border border-line bg-surface px-3 text-[13px] font-medium text-ink-soft transition-colors duration-200 hover:border-line-strong hover:text-ink">
      {deskripsi}
    </span>
  );
}
