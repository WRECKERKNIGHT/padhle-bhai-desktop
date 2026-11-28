import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      role="img"
      aria-label="PADHLE MITTAR logo: a student face-down on a book"
      className={cn("h-10 w-10", className)}
    >
      <rect width="64" height="64" rx="17" fill="#D7FF3E" />
      <path d="M10 43.5c6-2.6 12-3.4 22-1.6 10-1.8 16-1 22 1.6v8.2c-6-2.4-12-3-22-1.3-10-1.7-16-1.1-22 1.3Z" fill="#F2EDE4" stroke="#0B0B0C" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M32 41.9v8.2" stroke="#0B0B0C" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M31.9 40.2c-6.5 0-11.4-4.4-11.4-10.5 0-6.1 4.6-10.9 11.4-10.9 6.8 0 11.5 4.8 11.5 10.9 0 6.1-5 10.5-11.5 10.5Z" fill="#0B0B0C" />
      <path d="M22.8 27.5c1.6-4.5 5.4-7 9.9-7.1" stroke="#F2EDE4" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M20.9 41.5c-2.4.7-3.8 2.4-4.2 5.2M43.1 41.5c2.4.7 3.8 2.4 4.2 5.2" stroke="#0B0B0C" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M46 18.5h4l-4 4h4" stroke="#0B0B0C" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M52.5 12.8h3l-3 3h3" stroke="#0B0B0C" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Logo({
  className,
  tone = "dark",
  markClassName,
}: {
  className?: string;
  tone?: "dark" | "light";
  markClassName?: string;
}) {
  return (
    <span className={cn("group inline-flex items-center gap-2.5", className)}>
      <LogoMark className={cn("transition-transform duration-300 group-hover:-rotate-6", markClassName)} />
      <span className="display text-[19px] leading-none tracking-[-0.05em]">
        <span className={tone === "dark" ? "text-paper" : "text-ink"}>PADHLE</span>
        <span className="text-lime"> MITTAR</span>
      </span>
    </span>
  );
}
