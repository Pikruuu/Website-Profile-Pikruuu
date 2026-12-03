interface KapsulProps {
    deskripsi: string;
}

export default function Kapsul({ deskripsi }: KapsulProps) {
    return (
        <span className="inline-flex w-fit items-center rounded-full border border-line bg-surface px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-soft transition-colors duration-300 hover:border-lime-600 hover:text-ink">
            {deskripsi}
        </span>
    );
}
