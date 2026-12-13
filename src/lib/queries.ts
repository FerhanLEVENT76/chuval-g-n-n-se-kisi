import { queryOptions } from "@tanstack/react-query";
import { getArchive, getPiece, getShowcase, getSiteSettings } from "./shop.functions";

export const showcaseQuery = queryOptions({
  queryKey: ["showcase"],
  queryFn: () => getShowcase(),
  staleTime: 15_000,
});

export const archiveQuery = queryOptions({
  queryKey: ["archive"],
  queryFn: () => getArchive(),
  staleTime: 60_000,
});

export const pieceQuery = (id: string) =>
  queryOptions({
    queryKey: ["piece", id],
    queryFn: () => getPiece({ data: { id } }),
    staleTime: 15_000,
  });

export const settingsQuery = queryOptions({
  queryKey: ["settings"],
  queryFn: () => getSiteSettings(),
  staleTime: 60_000,
});
