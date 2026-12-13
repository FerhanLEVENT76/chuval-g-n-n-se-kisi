import { useSuspenseQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { DELIVERY_NOTE } from "@/lib/texts";
import { settingsQuery } from "@/lib/queries";
import { whatsappLink } from "@/lib/format";

export function SiteFooter() {
  const { data } = useSuspenseQuery(settingsQuery);
  return (
    <footer className="mt-20 border-t border-border bg-secondary">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-3">
        <div>
          <p className="font-display text-2xl font-semibold tracking-[0.28em]">CHUVAL</p>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted-foreground">
            Her gün Türkiye saatiyle 12:00'de vitrine çıkan, her biri tek olan üç antika ve eski ufak eşya.
          </p>
        </div>
        <div>
          <p className="eyebrow text-brass-deep">Kargo</p>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Tüm parçalarda kargo ücretsizdir. {DELIVERY_NOTE}
          </p>
        </div>
        <div>
          <p className="eyebrow text-brass-deep">İletişim</p>
          {data.whatsappNumber ? (
            <a
              href={whatsappLink(data.whatsappNumber)}
              target="_blank"
              rel="noreferrer"
              className="mt-3 block text-sm text-foreground underline decoration-border underline-offset-4 hover:decoration-brass"
            >
              WhatsApp destek hattı: {data.whatsappNumber}
            </a>
          ) : null}
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li>
              <Link to="/" className="hover:text-foreground">
                Günün Seçkisi
              </Link>
            </li>
            <li>
              <Link to="/arsiv" className="hover:text-foreground">
                Geçmiş Parçalar / Arşiv
              </Link>
            </li>
            <li>
              <Link to="/admin" className="hover:text-foreground">
                Yönetici Girişi
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border py-4 text-center text-xs text-muted-foreground">
        © CHUVAL · Antika ve eski ufak eşya
      </div>
    </footer>
  );
}
