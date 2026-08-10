import Image from "next/image";
import Link from "next/link";

type WordBrandProps = {
  className?: string;
};

export function WordBrand({ className = "" }: WordBrandProps) {
  return (
    <Link
      href="/"
      aria-label="Word Planet 首页"
      className={`flex min-h-11 min-w-0 items-center gap-3 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--word-green)] focus-visible:ring-offset-4 ${className}`}
    >
      <Image
        src="/brand/aimake-symbol.png"
        alt=""
        width={40}
        height={40}
        className="h-9 w-9 shrink-0 object-contain sm:h-10 sm:w-10"
        priority
      />
      <span className="min-w-0">
        <span className="block truncate text-base font-extrabold tracking-tight sm:text-lg">Word Planet</span>
        <span className="block text-[9px] font-bold tracking-[0.18em] text-[#53686b] sm:text-[10px]">词根拆解台 · Aimake</span>
      </span>
    </Link>
  );
}
