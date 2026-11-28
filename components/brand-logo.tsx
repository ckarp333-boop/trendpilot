"use client";

import Image from "next/image";
import Link from "next/link";
import { TrendingUp } from "lucide-react";
import { useAppearance } from "@/lib/client/appearance-store";

export function BrandLogo() {
  const { appearance } = useAppearance();

  return (
    <Link href="/" aria-label="TrendPilot home" className="flex items-center gap-2 font-semibold tracking-tight">
      {appearance.logoDataUrl ? (
        <Image
          src={appearance.logoDataUrl}
          alt=""
          width={140}
          height={48}
          unoptimized
          className="h-8 w-auto max-w-28 object-contain"
        />
      ) : (
        <span
          aria-hidden
          className="grid size-8 place-items-center rounded-lg bg-gradient-to-br from-primary to-[oklch(0.62_0.15_60)] text-primary-foreground shadow-sm"
        >
          <TrendingUp className="size-4.5" strokeWidth={2.5} />
        </span>
      )}
      <span>TrendPilot</span>
    </Link>
  );
}
