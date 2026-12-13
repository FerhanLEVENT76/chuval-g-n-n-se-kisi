import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { getNextDropAt, splitCountdown } from "@/lib/drop";

/** Live countdown to the next 12:00 (Türkiye). When it reaches zero the showcase reloads. */
export function Countdown({ serverNow }: { serverNow: string }) {
  const queryClient = useQueryClient();
  const [remaining, setRemaining] = useState<number | null>(null);

  useEffect(() => {
    // Correct for a wrong device clock using the server's time.
    const skew = Date.parse(serverNow) - Date.now();
    let target = getNextDropAt(new Date(Date.now() + skew)).getTime();
    const tick = () => {
      const now = Date.now() + skew;
      if (now >= target) {
        target = getNextDropAt(new Date(now)).getTime();
        void queryClient.invalidateQueries({ queryKey: ["showcase"] });
        void queryClient.invalidateQueries({ queryKey: ["archive"] });
        void queryClient.invalidateQueries({ queryKey: ["piece"] });
      }
      setRemaining(target - now);
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [serverNow, queryClient]);

  const parts = remaining === null ? null : splitCountdown(remaining);
  const cells: [string, string][] = [
    ["Saat", parts?.hours ?? "--"],
    ["Dakika", parts?.minutes ?? "--"],
    ["Saniye", parts?.seconds ?? "--"],
  ];

  return (
    <div
      role="timer"
      aria-label="Yeni seçkiye kalan süre"
      className="flex items-end justify-center gap-2 font-sans sm:gap-3"
    >
      {cells.map(([label, value], i) => (
        <div key={label} className="flex items-end gap-2 sm:gap-3">
          {i > 0 ? <span className="pb-6 text-2xl text-brass sm:text-3xl">:</span> : null}
          <div className="text-center">
            <div
              data-testid={`countdown-${label}`}
              className="min-w-16 border border-border bg-card px-3 py-2 text-3xl font-medium tabular-nums tracking-tight sm:min-w-20 sm:text-4xl"
            >
              {value}
            </div>
            <div className="eyebrow mt-1.5 text-muted-foreground">{label}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
