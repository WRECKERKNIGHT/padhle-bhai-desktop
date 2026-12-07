import { MemeSticker, MemeTag } from "@/components/brand/meme-stickers";
import { memeWall } from "@/lib/memes";
import { cn } from "@/lib/utils";

const memeTones = ["bg-paper text-ink", "bg-lime text-ink", "bg-tangerine text-ink", "bg-butter text-ink"];

export function MemeWall() {
  return (
    <section className="border-y border-line bg-ink-2/30 py-20 sm:py-28">
      <div className="container-bhai">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mono-label text-lime">Sticker pack</p>
            <h2 className="display mt-3 max-w-2xl text-4xl text-balance sm:text-5xl">
              Memes, but they <span className="serif italic text-paper/55">actually mean something.</span>
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-paper/45">
            Hand-drawn stickers, Hinglish lines and zero motivational-poster energy. Earn them by studying,
            not by paying.
          </p>
        </div>

        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {memeWall.map((meme, index) => (
            <li
              key={meme.line}
              className={cn(
                "group relative flex min-h-[190px] flex-col justify-between rounded-[1.5rem] border-2 border-ink/15 p-5 shadow-[4px_4px_0_0_#0B0B0C] transition hover:-translate-y-1",
                memeTones[index % memeTones.length],
              )}
            >
              <div className="flex items-start justify-between">
                <MemeSticker art={meme.art} rotate={index % 2 === 0 ? -4 : 4} tone={index % 3 === 0 ? "lime" : "paper"} />
                <MemeTag rotate={index % 2 === 0 ? 2 : -2}>{meme.tag}</MemeTag>
              </div>
              <p className="mt-4 text-sm font-semibold leading-snug text-ink/75">{meme.line}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
