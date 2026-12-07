import { cn } from "@/lib/utils";

const bars = [
  { className: "bg-lime", width: "88%" },
  { className: "bg-sky", width: "64%" },
  { className: "bg-berry", width: "76%" },
  { className: "bg-mint", width: "52%" },
];

export function PageLoader({
  label = "Page khul raha hai",
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn("mx-auto flex min-h-[48vh] max-w-5xl items-center justify-center px-4", className)}
    >
      <div className="w-full max-w-sm">
        <div className="flex items-end justify-between">
          <div>
            <p className="mono-label text-lime">PADHLE MITTAR</p>
            <p className="mt-2 text-sm font-medium text-paper/70">{label}</p>
          </div>
          <div className="flex gap-1" aria-hidden="true">
            {["bg-lime", "bg-sky", "bg-berry"].map((color, index) => (
              <span
                key={color}
                className={cn("h-2 w-2 animate-bounce rounded-full", color)}
                style={{ animationDelay: `${index * 120}ms` }}
              />
            ))}
          </div>
        </div>
        <div className="mt-5 space-y-2.5 rounded-3xl border border-line bg-ink-2 p-4">
          {bars.map((bar, index) => (
            <div key={bar.className} className="h-2.5 overflow-hidden rounded-full bg-paper/5">
              <span
                className={cn("block h-full animate-pulse rounded-full opacity-80", bar.className)}
                style={{ width: bar.width, animationDelay: `${index * 90}ms` }}
              />
            </div>
          ))}
        </div>
        <p className="mt-3 text-[10px] text-paper/25">Notes, practice aur progress load ho rahe hain.</p>
      </div>
    </div>
  );
}
