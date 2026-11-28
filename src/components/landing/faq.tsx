import { Plus } from "lucide-react";
import { faqs } from "@/lib/content";

export function Faq() {
  return (
    <div className="divide-y divide-line border-y border-line">
      {faqs.map((item) => (
        <details key={item.q} className="group py-5">
          <summary className="flex cursor-pointer list-none items-start justify-between gap-6 [&::-webkit-details-marker]:hidden">
            <span className="text-[15px] font-medium text-paper sm:text-base">{item.q}</span>
            <Plus className="mt-0.5 h-5 w-5 shrink-0 text-paper/40 transition-transform duration-300 group-open:rotate-45 group-open:text-lime" />
          </summary>
          <p className="mt-3 max-w-2xl pr-8 text-sm leading-relaxed text-paper/55">{item.a}</p>
        </details>
      ))}
    </div>
  );
}
