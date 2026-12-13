// Daily cycle: a "drop" opens at 12:00 Türkiye time (UTC+3, no DST) and lasts 24 hours.
// A piece's publish_date is the calendar day (Türkiye) its drop opens.
const HOUR_MS = 3_600_000;
const TR_OFFSET_MS = 3 * HOUR_MS;
const DROP_HOUR = 12;
const DAY_MS = 24 * HOUR_MS;

/** The publish_date (YYYY-MM-DD) of the drop that is live at `now`. */
export function getDropDate(now: Date): string {
  return new Date(now.getTime() + TR_OFFSET_MS - DROP_HOUR * HOUR_MS).toISOString().slice(0, 10);
}

/** The instant a drop with this publish_date opens. */
export function getDropStart(dropDate: string): Date {
  return new Date(Date.parse(`${dropDate}T00:00:00Z`) + DROP_HOUR * HOUR_MS - TR_OFFSET_MS);
}

/** The instant the live drop closes and the next one opens. */
export function getNextDropAt(now: Date): Date {
  return new Date(getDropStart(getDropDate(now)).getTime() + DAY_MS);
}

export type PieceState = "satista" | "satildi" | "suresi_doldu" | "planli";

export function getPieceState(
  piece: { status: string; publish_date: string },
  dropDate: string,
): PieceState {
  if (piece.status === "sold") return "satildi";
  if (piece.publish_date < dropDate) return "suresi_doldu";
  if (piece.publish_date > dropDate) return "planli";
  return "satista";
}

export function splitCountdown(ms: number): { hours: string; minutes: string; seconds: string } {
  const total = Math.max(0, Math.floor(ms / 1000));
  const pad = (n: number) => String(n).padStart(2, "0");
  return {
    hours: pad(Math.floor(total / 3600)),
    minutes: pad(Math.floor((total % 3600) / 60)),
    seconds: pad(total % 60),
  };
}
