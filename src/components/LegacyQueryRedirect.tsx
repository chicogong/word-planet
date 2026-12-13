"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export function LegacyQueryRedirect({ validRootIds }: { validRootIds: string[] }) {
  const searchParams = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    const raw = searchParams.get("q")?.trim().toLowerCase();
    if (!raw) return;

    const target = validRootIds.includes(raw) ? raw : "struct";
    const hash = typeof window !== "undefined" ? window.location.hash : "";
    router.replace(`/roots/${encodeURIComponent(target)}${hash}`);
  }, [searchParams, router, validRootIds]);

  return null;
}
