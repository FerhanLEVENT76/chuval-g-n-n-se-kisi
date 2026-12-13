import { Link } from "@tanstack/react-router";
import { AlertTriangle, Truck } from "lucide-react";
import type { ReactNode } from "react";
import type { PieceState } from "@/lib/drop";
import { formatDateTR, formatTRY } from "@/lib/format";
import { DELIVERY_NOTE } from "@/lib/texts";
import type { Piece } from "@/lib/types";
import { cn } from "@/lib/utils";

const STATE_BADGE: Record<PieceState, { label: string; className: string }> = {
  satista: { label: "Satışta", className: "border-olive bg-olive text-olive-foreground" },
  satildi: { label: "SATILDI", className: "border-foreground bg-foreground text-background" },
  suresi_doldu: { label: "SÜRESİ DOLDU", className: "border-border bg-secondary text-muted-foreground" },
  planli: { label: "Planlandı", className: "border-border bg-card text-muted-foreground" },
};

export function StateBadge({ state }: { state: PieceState }) {
  const badge = STATE_BADGE[state];
  return <span className={cn("eyebrow inline-block border px-2.5 py-1", badge.className)}>{badge.label}</span>;
}

export function FeaturedBadge() {
  return (
    <span className="eyebrow inline-block border border-brass bg-brass px-2.5 py-1 text-brass-foreground">
      Günün Parçası
    </span>
  );
}

function Spec({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-1 border-t border-border py-3 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-4">
      <dt className="eyebrow pt-0.5 text-muted-foreground">{label}</dt>
      <dd className="text-sm leading-relaxed">{children}</dd>
    </div>
  );
}

export function ConditionBox({ note }: { note: string }) {
  return (
    <div role="note" className="border-2 border-brass bg-secondary p-4">
      <p className="eyebrow flex items-center gap-2 text-brass-deep">
        <AlertTriangle className="size-4 shrink-0" aria-hidden /> Kondisyon ve Kusur Notu
      </p>
      <p className="mt-2 text-sm leading-relaxed text-foreground">{note}</p>
    </div>
  );
}

type Props = {
  piece: Piece;
  state: PieceState;
  /** Featured and detail views use the larger heading. */
  size?: "large" | "regular";
  headingLevel?: "h1" | "h2";
  linkTitle?: boolean;
};

/** Everything a visitor must see about a piece besides its photos. */
export function PieceDetails({ piece, state, size = "regular", headingLevel = "h2", linkTitle = true }: Props) {
  const Heading = headingLevel;
  const onSale = state === "satista";
  return (
    <div className="flex min-w-0 flex-col gap-5">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          {piece.is_featured ? <FeaturedBadge /> : null}
          <StateBadge state={state} />
        </div>
        <Heading
          className={cn(
            "mt-3 font-display leading-tight font-semibold text-balance",
            size === "large" ? "text-3xl sm:text-4xl lg:text-[2.75rem]" : "text-2xl sm:text-3xl",
          )}
        >
          {linkTitle ? (
            <Link to="/parca/$id" params={{ id: piece.id }} className="hover:text-brass-deep">
              {piece.name}
            </Link>
          ) : (
            piece.name
          )}
        </Heading>
        <p className="mt-3 text-[0.95rem] leading-relaxed text-muted-foreground">{piece.story}</p>
      </div>

      <dl className="border-b border-border">
        <Spec label="Ölçüler">{piece.dimensions}</Spec>
        <Spec label="Malzeme / Dönem">{piece.material_period}</Spec>
        <Spec label="Yayın Tarihi">{formatDateTR(piece.publish_date)}</Spec>
      </dl>

      <ConditionBox note={piece.condition_note} />

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <p className={cn("font-sans font-semibold tabular-nums", size === "large" ? "text-3xl" : "text-2xl")}>
          {formatTRY(piece.price_try)}
        </p>
        <span className="eyebrow inline-flex items-center gap-1.5 border border-olive px-2.5 py-1 text-olive">
          <Truck className="size-3.5" aria-hidden /> Kargo Ücretsiz
        </span>
      </div>

      <p className="text-xs leading-relaxed text-muted-foreground">{DELIVERY_NOTE}</p>

      {onSale ? (
        <Link
          to="/satin-al/$id"
          params={{ id: piece.id }}
          className="inline-flex h-12 items-center justify-center bg-primary px-8 text-sm font-semibold tracking-[0.14em] text-primary-foreground uppercase transition-colors hover:bg-brass-deep"
        >
          Satın Al
        </Link>
      ) : (
        <button
          type="button"
          disabled
          className="inline-flex h-12 cursor-not-allowed items-center justify-center border border-border bg-secondary px-8 text-sm font-semibold tracking-[0.14em] text-muted-foreground uppercase"
        >
          {state === "satildi" ? "Satıldı" : "Satışa Kapalı"}
        </button>
      )}
    </div>
  );
}
