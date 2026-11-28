"use client";

import { useMounted } from "@/lib/use-mounted";
import { daysUntil } from "@/lib/utils";

export function DaysLeft({
  date,
  suffix = " days",
  placeholder = "—",
  className,
}: {
  date: string;
  suffix?: string;
  placeholder?: string;
  className?: string;
}) {
  const mounted = useMounted();
  const days = mounted ? daysUntil(date) : null;

  return <span className={className}>{days === null ? placeholder : `${days}${suffix}`}</span>;
}

export function CurrentYear() {
  const mounted = useMounted();

  return <>{mounted ? new Date().getFullYear() : 2026}</>;
}
