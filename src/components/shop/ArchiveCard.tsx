import { Link } from "@tanstack/react-router";
import type { PieceState } from "@/lib/drop";
import { formatDateTR, formatTRY } from "@/lib/format";
import type { Piece } from "@/lib/types";
import { StateBadge } from "./PieceDetails";

export function ArchiveCard({ piece, state }: { piece: Piece; state: PieceState }) {
  const cover = piece.photos[0];
  return (
    <article className="flex flex-col border border-border bg-card">
      <Link to="/parca/$id" params={{ id: piece.id }} className="relative block aspect-[4/3] overflow-hidden bg-secondary">
        {cover ? (
          <img
            src={cover}
            alt={piece.name}
            loading="lazy"
            width={1400}
            height={1050}
            className="size-full object-cover opacity-90 saturate-[0.7] transition duration-500 hover:opacity-100 hover:saturate-100"
          />
        ) : null}
        <span className="absolute top-3 left-3">
          <StateBadge state={state} />
        </span>
      </Link>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <p className="eyebrow text-muted-foreground">{formatDateTR(piece.publish_date)}</p>
        <h2 className="font-display text-2xl leading-tight font-semibold">
          <Link to="/parca/$id" params={{ id: piece.id }} className="hover:text-brass-deep">
            {piece.name}
          </Link>
        </h2>
        <p className="line-clamp-4 text-sm leading-relaxed text-muted-foreground">{piece.story}</p>
        <dl className="mt-auto space-y-1.5 border-t border-border pt-3 text-sm">
          <div>
            <dt className="eyebrow inline text-muted-foreground">Ölçüler </dt>
            <dd className="inline">{piece.dimensions}</dd>
          </div>
          <div>
            <dt className="eyebrow inline text-muted-foreground">Malzeme / Dönem </dt>
            <dd className="inline">{piece.material_period}</dd>
          </div>
          <div>
            <dt className="eyebrow inline text-muted-foreground">Fiyat </dt>
            <dd className="inline tabular-nums">{formatTRY(piece.price_try)}</dd>
          </div>
        </dl>
      </div>
    </article>
  );
}
