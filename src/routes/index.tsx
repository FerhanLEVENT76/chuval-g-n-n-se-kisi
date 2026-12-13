import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Countdown } from "@/components/shop/Countdown";
import { PieceDetails } from "@/components/shop/PieceDetails";
import { PieceGallery } from "@/components/shop/PieceGallery";
import { getPieceState } from "@/lib/drop";
import { formatDateTR } from "@/lib/format";
import { showcaseQuery } from "@/lib/queries";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(showcaseQuery),
  head: () => ({
    meta: [
      { title: "Günün Seçkisi — CHUVAL" },
      {
        name: "description",
        content: "Bugünün üç tekil antika parçası. Her gün saat 12:00'de yeni seçki; kargo ücretsiz.",
      },
      { property: "og:title", content: "Günün Seçkisi — CHUVAL" },
      {
        property: "og:description",
        content: "Bugünün üç tekil antika parçası. Her gün saat 12:00'de yeni seçki.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
  errorComponent: () => <RouteMessage title="Günün seçkisi yüklenemedi" />,
  notFoundComponent: () => <RouteMessage title="Sayfa bulunamadı" />,
});

function RouteMessage({ title }: { title: string }) {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="text-3xl font-semibold">{title}</h1>
      <p className="mt-3 text-sm text-muted-foreground">Lütfen sayfayı yenileyip tekrar deneyin.</p>
    </div>
  );
}

function Index() {
  const { data } = useSuspenseQuery(showcaseQuery);
  const featured = data.pieces.find((p) => p.is_featured) ?? data.pieces[0];
  const others = data.pieces.filter((p) => p.id !== featured?.id);

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6">
      <section className="border-b border-border py-8 text-center sm:py-10">
        <p className="eyebrow text-brass-deep">{formatDateTR(data.dropDate)} seçkisi</p>
        <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">Günün Seçkisi</h1>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
          Üç parça, her biri tek. Yarın saat 12:00'de bu seçki kapanır ve yenisi vitrine çıkar.
        </p>
        <p className="eyebrow mt-6 mb-3 text-muted-foreground">Yeni seçkiye kalan süre</p>
        <Countdown serverNow={data.serverNow} />
      </section>

      {featured ? (
        <>
          <section aria-label="Günün Parçası" className="py-10 sm:py-14">
            <article className="vitrine-frame grid gap-8 bg-card p-5 shadow-vitrine sm:p-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-12">
              <PieceGallery
                photos={featured.photos}
                name={featured.name}
                priority
                dimmed={featured.status === "sold"}
              />
              <PieceDetails piece={featured} state={getPieceState(featured, data.dropDate)} size="large" />
            </article>
          </section>

          {others.length > 0 ? (
            <section aria-label="Günün diğer parçaları" className="grid gap-8 md:grid-cols-2">
              {others.map((piece) => (
                <article key={piece.id} className="flex flex-col gap-6 border border-border bg-card p-5 sm:p-6">
                  <PieceGallery photos={piece.photos} name={piece.name} dimmed={piece.status === "sold"} />
                  <PieceDetails piece={piece} state={getPieceState(piece, data.dropDate)} />
                </article>
              ))}
            </section>
          ) : null}
        </>
      ) : (
        <section className="py-20 text-center">
          <h2 className="text-3xl font-semibold">Bugünün vitrini boş</h2>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
            Bugün için yayınlanmış parça bulunmuyor. Bir sonraki seçki saat 12:00'de vitrine çıkar; o zamana
            kadar geçmiş parçalara göz atabilirsiniz.
          </p>
          <Link
            to="/arsiv"
            className="mt-6 inline-flex h-11 items-center justify-center border border-foreground px-6 text-sm font-semibold tracking-[0.14em] uppercase hover:bg-foreground hover:text-background"
          >
            Geçmiş Parçalar / Arşiv
          </Link>
        </section>
      )}
    </div>
  );
}
