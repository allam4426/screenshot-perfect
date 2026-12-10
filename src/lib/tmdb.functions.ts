import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { fetchCatalogPage, fetchSeasonEpisodes, fetchSeasons, fetchTitle, tmdb } from './tmdb.server';
import { remoteMovieId } from './tmdb-catalog';

type Ctx = { supabase: import('@supabase/supabase-js').SupabaseClient<import('@/integrations/supabase/types').Database>; userId: string };
async function assertAdmin(ctx: Ctx) {
  const { data } = await ctx.supabase.from('user_roles').select('role').eq('user_id', ctx.userId).eq('role', 'admin').maybeSingle();
  if (!data) throw new Error('Only administrators can manage movies.');
}
const kind = z.enum(['movie', 'series']);
const browseMode = z.enum(['movies', 'series', 'latest', 'popular', 'trending', 'search', 'categories', 'languages']);

export const searchTmdb = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth])
  .inputValidator(data => z.object({ query: z.string().trim().min(1).max(100), kind }).parse(data))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const access = { lovableKey: process.env['LOVABLE_API_KEY'], tmdbKey: process.env['UDC_TMDB_API_KEY'], directKey: process.env['TMDB_API_KEY'] };
    const result = await tmdb<{ results: { id: number; title?: string; name?: string; release_date?: string; first_air_date?: string; poster_path: string | null; overview: string }[] }>(`/search/${data.kind === 'movie' ? 'movie' : 'tv'}`, { query: data.query, include_adult: 'false' }, access);
    return result.results.slice(0, 20).map(item => ({ tmdb_id: item.id, title: item.title ?? item.name ?? 'Untitled', date: item.release_date ?? item.first_air_date ?? '', poster: item.poster_path ? `https://image.tmdb.org/t/p/w185${item.poster_path}` : '', overview: item.overview }));
  });

export const previewTmdb = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth])
  .inputValidator(data => z.object({ tmdb_id: z.number().int().positive(), kind }).parse(data))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const access = { lovableKey: process.env['LOVABLE_API_KEY'], tmdbKey: process.env['UDC_TMDB_API_KEY'], directKey: process.env['TMDB_API_KEY'] };
    return fetchTitle(data.tmdb_id, data.kind, access);
  });

export const addFromTmdb = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(data => z.object({ tmdb_id: z.number().int().positive(), kind }).parse(data))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { data: existing } = await context.supabase.from('movies').select('id').eq('kind', data.kind).eq('tmdb_id', data.tmdb_id).maybeSingle();
    if (existing) return { id: existing.id, duplicate: true };
    const access = { lovableKey: process.env['LOVABLE_API_KEY'], tmdbKey: process.env['UDC_TMDB_API_KEY'], directKey: process.env['TMDB_API_KEY'] };
    const title = await fetchTitle(data.tmdb_id, data.kind, access);
    const { data: row, error } = await context.supabase.from('movies').insert({ ...title, id: `${data.kind === 'movie' ? 'm' : 'tv'}-${title.tmdb_id}` }).select('id').single();
    if (error) { console.error(error); throw new Error('The movie could not be saved.'); }
    return { id: row.id, duplicate: false };
  });

export const updateMovie = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(data => z.object({ id: z.string().min(1), title: z.string().trim().min(1).max(200), overview: z.string().max(5000), featured: z.boolean(), trending: z.boolean(), tmdb_id: z.number().int().positive().nullable() }).parse(data))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { id, ...rest } = data;
    const { error } = await context.supabase.from('movies').update(rest).eq('id', id);
    if (error) { console.error(error); throw new Error(error.code === '23505' ? 'Another title already uses that TMDB ID.' : 'The movie could not be updated.'); }
    return { ok: true };
  });

export const deleteMovie = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(data => z.object({ id: z.string().min(1) }).parse(data))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { error } = await context.supabase.from('movies').delete().eq('id', data.id);
    if (error) { console.error(error); throw new Error('The movie could not be deleted.'); }
    return { ok: true };
  });

export const browseTmdb = createServerFn({ method: 'GET' })
  .inputValidator(data => z.object({
    mode: browseMode,
    query: z.string().trim().max(100),
    genre: z.string().max(50),
    year: z.string().regex(/^\d{4}$/).or(z.literal('')),
    rating: z.string().regex(/^\d(\.\d)?$/).or(z.literal('')),
    language: z.string().regex(/^[a-z]{2}$/).or(z.literal('')),
    page: z.number().int().min(1).max(500),
  }).parse(data))
  .handler(async ({ data }) => {
    const access = { lovableKey: process.env['LOVABLE_API_KEY'], tmdbKey: process.env['UDC_TMDB_API_KEY'], directKey: process.env['TMDB_API_KEY'] };
    return fetchCatalogPage(data, access);
  });

export const getTmdbTitle = createServerFn({ method: 'GET' })
  .inputValidator(data => z.object({ tmdb_id: z.number().int().positive(), kind }).parse(data))
  .handler(async ({ data }) => {
    const access = { lovableKey: process.env['LOVABLE_API_KEY'], tmdbKey: process.env['UDC_TMDB_API_KEY'], directKey: process.env['TMDB_API_KEY'] };
    const title = await fetchTitle(data.tmdb_id, data.kind, access);
    return {
      id: remoteMovieId(data.kind, data.tmdb_id),
      title: title.title,
      year: title.year,
      rating: title.rating,
      genres: title.genres,
      runtime: title.runtime,
      language: title.language,
      kind: title.kind,
      poster: title.poster,
      backdrop: title.backdrop,
      overview: title.overview,
      cast: title.cast_members,
      director: title.director,
      featured: false,
      trending: false,
      tmdb_id: title.tmdb_id,
      trailer: title.trailer,
      release_date: title.release_date,
    };
  });

export const getSeasons = createServerFn({ method: 'GET' })
  .inputValidator(data => z.object({ tmdb_id: z.number().int().positive() }).parse(data))
  .handler(async ({ data }) => {
    const access = { lovableKey: process.env['LOVABLE_API_KEY'], tmdbKey: process.env['UDC_TMDB_API_KEY'], directKey: process.env['TMDB_API_KEY'] };
    return fetchSeasons(data.tmdb_id, access);
  });

export const getEpisodes = createServerFn({ method: 'GET' })
  .inputValidator(data => z.object({ tmdb_id: z.number().int().positive(), season: z.number().int().min(0) }).parse(data))
  .handler(async ({ data }) => {
    const access = { lovableKey: process.env['LOVABLE_API_KEY'], tmdbKey: process.env['UDC_TMDB_API_KEY'], directKey: process.env['TMDB_API_KEY'] };
    return fetchSeasonEpisodes(data.tmdb_id, data.season, access);
  });
