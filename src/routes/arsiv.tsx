import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArchiveCard } from "@/components/shop/ArchiveCard";
import { getPieceState } from "@/lib/drop";
import { archiveQuery } from "@/lib/queries";

export const Route = createFileRoute("/arsiv")({
  loader: ({ context }) => context.queryClient.ensureQueryData(archiveQuery),
  head: () => ({
    meta: [
      { title: "Geçmiş Parçalar / Arşiv — CHUVAL" },
      {
        name: "description",
        content: "CHUVAL vitrininden geçen antika parçalar: satılanlar ve yayın süresi dolanlar.",
      },
      { property: "og:title", content: "Geçmiş Parçalar / Arşiv — CHUVAL" },
      {
        property: "og:description",
        content: "CHUVAL vitrininden geçen antika parçalar: satılanlar ve yayın süresi dolanlar.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Archive,
  errorComponent: () => <Message title="Arşiv yüklenemedi" />,
  notFoundComponent: () => <Message title="Sayfa bulunamadı" />,
});

function Message({ title }: { title: string }) {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="text-3xl font-semibold">{title}</h1>
      <p className="mt-3 text-sm text-muted-foreground">Lütfen sayfayı yenileyip tekrar deneyin.</p>
    </div>
  );
}

function Archive() {
  const { data } = useSuspenseQuery(archiveQuery);
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6">
      <section className="border-b border-border py-8 text-center sm:py-10">
        <p className="eyebrow text-brass-deep">Vitrinden geçenler</p>
        <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">Geçmiş Parçalar / Arşiv</h1>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
          Önceki günlerde satılan ya da 24 saatlik yayın süresi dolan parçalar. Bu parçalar satışa kapalıdır.
        </p>
      </section>
      {data.pieces.length > 0 ? (
        <div className="grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-3">
          {data.pieces.map((piece) => (
            <ArchiveCard key={piece.id} piece={piece} state={getPieceState(piece, data.dropDate)} />
          ))}
        </div>
      ) : (
        <div className="py-20 text-center">
          <p className="text-sm text-muted-foreground">Arşivde henüz parça yok.</p>
          <Link to="/" className="mt-4 inline-block text-sm underline underline-offset-4">
            Günün Seçkisine dön
          </Link>
        </div>
      )}
    </div>
  );
}
