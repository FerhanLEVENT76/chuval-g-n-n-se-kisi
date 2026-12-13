import { ChevronLeft, ChevronRight, Expand } from "lucide-react";
import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

type Props = {
  photos: readonly string[];
  name: string;
  /** The first-screen gallery loads eagerly at high priority. */
  priority?: boolean;
  dimmed?: boolean;
};

export function PieceGallery({ photos, name, priority = false, dimmed = false }: Props) {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const index = Math.min(active, photos.length - 1);
  const current = photos[index];
  if (!current) return null;
  const step = (delta: number) => setActive((index + delta + photos.length) % photos.length);

  return (
    <div className="flex flex-col gap-3">
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`${name} fotoğrafını büyüt`}
        className="group relative block aspect-[4/3] w-full cursor-zoom-in overflow-hidden border border-border bg-secondary"
      >
        <img
          src={current}
          alt={`${name} — fotoğraf ${index + 1}`}
          width={1400}
          height={1050}
          {...(priority ? { fetchPriority: "high" as const } : { loading: "lazy" as const })}
          className={cn("size-full object-cover", dimmed && "opacity-80 saturate-50")}
        />
        <span className="absolute right-3 bottom-3 flex items-center gap-1.5 bg-card/90 px-2 py-1 text-xs text-foreground">
          <Expand className="size-3.5" aria-hidden /> Büyüt
        </span>
      </button>

      {photos.length > 1 ? (
        <div className="flex gap-2" role="group" aria-label="Fotoğraf önizlemeleri">
          {photos.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Fotoğraf ${i + 1}`}
              aria-pressed={i === index}
              className={cn(
                "aspect-square w-16 shrink-0 overflow-hidden border bg-secondary sm:w-20",
                i === index ? "border-brass ring-1 ring-brass" : "border-border opacity-80 hover:opacity-100",
              )}
            >
              <img src={src} alt="" loading="lazy" width={160} height={160} className="size-full object-cover" />
            </button>
          ))}
        </div>
      ) : null}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-5xl gap-3 border-border bg-card p-3 sm:p-4">
          <DialogTitle className="pr-8 font-display text-xl">{name}</DialogTitle>
          <DialogDescription className="sr-only">Büyütülmüş fotoğraf görünümü</DialogDescription>
          <div className="relative">
            <img
              src={current}
              alt={`${name} — büyük fotoğraf ${index + 1}`}
              className="max-h-[78vh] w-full bg-secondary object-contain"
            />
            {photos.length > 1 ? (
              <>
                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label="Önceki fotoğraf"
                  className="absolute top-1/2 left-2 -translate-y-1/2 border border-border bg-card/90 p-2 hover:bg-card"
                >
                  <ChevronLeft className="size-5" />
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label="Sonraki fotoğraf"
                  className="absolute top-1/2 right-2 -translate-y-1/2 border border-border bg-card/90 p-2 hover:bg-card"
                >
                  <ChevronRight className="size-5" />
                </button>
              </>
            ) : null}
          </div>
          <p className="text-center text-xs text-muted-foreground">
            {index + 1} / {photos.length}
          </p>
        </DialogContent>
      </Dialog>
    </div>
  );
}
