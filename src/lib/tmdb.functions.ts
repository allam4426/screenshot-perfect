import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { fetchSeasonEpisodes, fetchSeasons, fetchTitle, tmdb } from './tmdb.server';

type Ctx = { supabase: import('@supabase/supabase-js').SupabaseClient<import('@/integrations/supabase/types').Database>; userId: string };
async function assertAdmin(ctx: Ctx) {
  const { data } = await ctx.supabase.from('user_roles').select('role').eq('user_id', ctx.userId).eq('role', 'admin').maybeSingle();
  if (!data) throw new Error('Only administrators can manage movies.');
}
const kind = z.enum(['movie', 'series']);

export const searchTmdb = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth])
  .inputValidator(d => z.object({ query: z.string().trim().min(1).max(100), kind }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const r = await tmdb<{ results: { id: number; title?: string; name?: string; release_date?: string; first_air_date?: string; poster_path: string | null; overview: string }[] }>(`/search/${data.kind === 'movie' ? 'movie' : 'tv'}`, { query: data.query, include_adult: 'false' });
    return r.results.slice(0, 20).map(x => ({ tmdb_id: x.id, title: x.title ?? x.name ?? 'Untitled', date: x.release_date ?? x.first_air_date ?? '', poster: x.poster_path ? `https://image.tmdb.org/t/p/w185${x.poster_path}` : '', overview: x.overview }));
  });

export const previewTmdb = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth])
  .inputValidator(d => z.object({ tmdb_id: z.number().int().positive(), kind }).parse(d))
  .handler(async ({ data, context }) => { await assertAdmin(context); return fetchTitle(data.tmdb_id, data.kind); });

export const addFromTmdb = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(d => z.object({ tmdb_id: z.number().int().positive(), kind }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { data: existing } = await context.supabase.from('movies').select('id').eq('kind', data.kind).eq('tmdb_id', data.tmdb_id).maybeSingle();
    if (existing) return { id: existing.id, duplicate: true };
    const t = await fetchTitle(data.tmdb_id, data.kind);
    const { data: row, error } = await context.supabase.from('movies').insert({ ...t, id: `${data.kind === 'movie' ? 'm' : 'tv'}-${t.tmdb_id}` }).select('id').single();
    if (error) { console.error(error); throw new Error('The movie could not be saved.'); }
    return { id: row.id, duplicate: false };
  });

export const updateMovie = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(d => z.object({ id: z.string().min(1), title: z.string().trim().min(1).max(200), overview: z.string().max(5000), featured: z.boolean(), trending: z.boolean(), tmdb_id: z.number().int().positive().nullable() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { id, ...rest } = data;
    const { error } = await context.supabase.from('movies').update(rest).eq('id', id);
    if (error) { console.error(error); throw new Error(error.code === '23505' ? 'Another title already uses that TMDB ID.' : 'The movie could not be updated.'); }
    return { ok: true };
  });

export const deleteMovie = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(d => z.object({ id: z.string().min(1) }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { error } = await context.supabase.from('movies').delete().eq('id', data.id);
    if (error) { console.error(error); throw new Error('The movie could not be deleted.'); }
    return { ok: true };
  });

export const getSeasons = createServerFn({ method: 'GET' })
  .inputValidator(d => z.object({ tmdb_id: z.number().int().positive() }).parse(d))
  .handler(async ({ data }) => fetchSeasons(data.tmdb_id));

export const getEpisodes = createServerFn({ method: 'GET' })
  .inputValidator(d => z.object({ tmdb_id: z.number().int().positive(), season: z.number().int().min(0) }).parse(d))
  .handler(async ({ data }) => fetchSeasonEpisodes(data.tmdb_id, data.season));
