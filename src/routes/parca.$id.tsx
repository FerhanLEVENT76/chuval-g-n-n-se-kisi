import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { PieceDetails } from "@/components/shop/PieceDetails";
import { PieceGallery } from "@/components/shop/PieceGallery";
import { getPieceState } from "@/lib/drop";
import { pieceQuery } from "@/lib/queries";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const Route = createFileRoute("/parca/$id")({
  loader: ({ context, params }) => {
    if (!UUID.test(params.id)) throw notFound();
    return context.queryClient.ensureQueryData(pieceQuery(params.id));
  },
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: "Parça — CHUVAL" }, { name: "robots", content: "noindex" }] };
    const { piece } = loaderData;
    const description = piece.story.slice(0, 155);
    const cover = piece.photos[0];
    return {
      meta: [
        { title: `${piece.name} — CHUVAL` },
        { name: "description", content: description },
        { property: "og:title", content: `${piece.name} — CHUVAL` },
        { property: "og:description", content: description },
        { property: "og:type", content: "product" },
        { name: "twitter:card", content: "summary_large_image" },
        ...(cover?.startsWith("https://")
          ? [
              { property: "og:image", content: cover },
              { name: "twitter:image", content: cover },
            ]
          : []),
      ],
    };
  },
  component: PiecePage,
  errorComponent: () => <Message title="Parça yüklenemedi" />,
  notFoundComponent: () => <Message title="Bu parça bulunamadı" />,
});

function Message({ title }: { title: string }) {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="text-3xl font-semibold">{title}</h1>
      <Link to="/" className="mt-4 inline-block text-sm underline underline-offset-4">
        Günün Seçkisine dön
      </Link>
    </div>
  );
}

function PiecePage() {
  const { id } = Route.useParams();
  const { data } = useSuspenseQuery(pieceQuery(id));
  const { piece, dropDate } = data;
  const state = getPieceState(piece, dropDate);
  const archived = piece.publish_date < dropDate;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <Link
        to={archived ? "/arsiv" : "/"}
        className="eyebrow inline-flex items-center gap-2 text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" aria-hidden /> {archived ? "Geçmiş Parçalar / Arşiv" : "Günün Seçkisi"}
      </Link>
      <article className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-12">
        <PieceGallery photos={piece.photos} name={piece.name} priority dimmed={state !== "satista"} />
        <PieceDetails piece={piece} state={state} size="large" headingLevel="h1" linkTitle={false} />
      </article>
    </div>
  );
}
