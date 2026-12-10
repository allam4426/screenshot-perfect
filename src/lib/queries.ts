import { queryOptions } from '@tanstack/react-query';
import { getCatalog } from './catalog.functions';
import { getTmdbTitle } from './tmdb.functions';
import type { TmdbKind } from './tmdb-catalog';

export const catalogOptions = queryOptions({ queryKey: ['catalog'], queryFn: () => getCatalog(), staleTime: 1000 * 60 * 5 });
export function tmdbTitleOptions(kind: TmdbKind, tmdbId: number) {
  return queryOptions({
    queryKey: ['tmdb-title', kind, tmdbId],
    queryFn: () => getTmdbTitle({ data: { kind, tmdb_id: tmdbId } }),
    staleTime: 60 * 60 * 1000,
  });
}
export function pageHead(title: string, description: string, image?: string) {
  const artwork = image?.startsWith('https://') ? [
    { property: 'og:image', content: image },
    { name: 'twitter:image', content: image },
  ] : [];
  return {
    meta: [
      { title: `${title} | Flix movie` },
      { name: 'description', content: description },
      { property: 'og:title', content: `${title} | Flix movie` },
      { property: 'og:description', content: description },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
      ...artwork,
    ],
  };
}
