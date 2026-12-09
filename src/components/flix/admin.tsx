import { useState } from 'react';
import { useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Link } from '@tanstack/react-router';
import { Search, Plus, Trash2, Save } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { catalogOptions } from '@/lib/queries';
import { addFromTmdb, deleteMovie, previewTmdb, searchTmdb, updateMovie } from '@/lib/tmdb.functions';
import { useFlix } from './context';
import { AdminSubscriptions } from './admin-subscriptions';
import type { Movie } from '@/lib/catalog';
type Kind = 'movie' | 'series';
type Result = Awaited<ReturnType<typeof searchTmdb>>[number];
type Preview = Awaited<ReturnType<typeof previewTmdb>>;
export function AdminPage() {
  const { user, isAdmin, authReady, openAuth } = useFlix();
  const qc = useQueryClient();
  const { data: movies } = useSuspenseQuery(catalogOptions);
  const search = useServerFn(searchTmdb), preview = useServerFn(previewTmdb), add = useServerFn(addFromTmdb), update = useServerFn(updateMovie), remove = useServerFn(deleteMovie);
  const [kind, setKind] = useState<Kind>('movie'), [query, setQuery] = useState(''), [results, setResults] = useState<Result[]>([]), [picked, setPicked] = useState<Preview | null>(null);
  const refresh = () => qc.invalidateQueries({ queryKey: catalogOptions.queryKey });
  const searchM = useMutation({ mutationFn: () => search({ data: { query, kind } }), onSuccess: r => { setResults(r); setPicked(null); }, onError: e => toast.error(e.message) });
  const previewM = useMutation({ mutationFn: (id: number) => preview({ data: { tmdb_id: id, kind } }), onSuccess: setPicked, onError: e => toast.error(e.message) });
  const addM = useMutation({ mutationFn: (p: Preview) => add({ data: { tmdb_id: p.tmdb_id, kind: p.kind } }), onSuccess: async r => { await refresh(); toast.success(r.duplicate ? 'Already in your catalog' : 'Movie added'); setPicked(null); }, onError: e => toast.error(e.message) });
  const delM = useMutation({ mutationFn: (id: string) => remove({ data: { id } }), onSuccess: async () => { await refresh(); toast.success('Deleted'); }, onError: e => toast.error(e.message) });
  const updM = useMutation({ mutationFn: (d: { id: string; title: string; overview: string; featured: boolean; trending: boolean; tmdb_id: number | null }) => update({ data: d }), onSuccess: async () => { await refresh(); toast.success('Saved'); }, onError: e => toast.error(e.message) });
  if (!authReady) return <main className="page-width pt-40" />;
  if (!user) return <main className="page-width pt-40 text-center"><h1 className="text-3xl">Admins only</h1><Button className="mt-6" onClick={openAuth}>Sign in</Button></main>;
  if (!isAdmin) return <main className="page-width pt-40 text-center"><h1 className="text-3xl">Admins only</h1><p className="mt-3 text-muted-foreground">Your account can't manage movies.</p></main>;
  return <main className="page-width pt-28 pb-16 md:pt-36">
    <h1 className="text-3xl font-semibold">Manage Flix movie</h1>
    <AdminSubscriptions />
    <section className="mt-8"><h2 className="text-xl">Add Movie from TMDB</h2>
      <form className="mt-4 flex flex-wrap gap-3" onSubmit={e => { e.preventDefault(); if (query.trim()) searchM.mutate(); }}>
        <select aria-label="Type" value={kind} onChange={e => setKind(e.target.value as Kind)}><option value="movie">Movie</option><option value="series">TV series</option></select>
        <input className="min-w-0 flex-1" aria-label="Search TMDB" placeholder="Search TMDB…" value={query} onChange={e => setQuery(e.target.value)} />
        <Button type="submit" disabled={searchM.isPending}><Search />Search</Button>
      </form>
      {picked ? <div className="mt-6 flex flex-col gap-6 md:flex-row"><img src={picked.poster} alt="" className="w-40 self-start rounded-md" /><div className="max-w-2xl"><h3 className="text-2xl font-semibold">{picked.title}</h3><p className="mt-2 text-sm text-muted-foreground">{picked.release_date} · {picked.genres.join(', ')} · ★ {picked.rating} · {picked.runtime} min · TMDB {picked.tmdb_id}</p><p className="mt-4 text-sm leading-relaxed">{picked.overview}</p><div className="mt-5 flex gap-3"><Button onClick={() => addM.mutate(picked)} disabled={addM.isPending}><Plus />Add Movie</Button><Button variant="ghost" onClick={() => setPicked(null)}>Back to results</Button></div></div></div>
        : <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">{results.map(r => <button key={r.tmdb_id} className="text-left" onClick={() => previewM.mutate(r.tmdb_id)}>{r.poster ? <img src={r.poster} alt="" className="aspect-[2/3] w-full rounded-md object-cover" /> : <div className="aspect-[2/3] rounded-md bg-secondary" />}<p className="mt-2 text-sm">{r.title}</p><p className="text-xs text-muted-foreground">{r.date.slice(0, 4)}</p></button>)}</div>}
    </section>
    <section className="mt-12"><h2 className="text-xl">Catalog ({movies.length})</h2>
      <div className="mt-4 grid gap-3">{movies.map(m => <EditRow key={m.id} movie={m} onSave={d => updM.mutate(d)} onDelete={() => { if (confirm(`Delete ${m.title}?`)) delM.mutate(m.id); }} />)}</div>
    </section>
  </main>;
}
function EditRow({ movie, onSave, onDelete }: { movie: Movie; onSave: (d: { id: string; title: string; overview: string; featured: boolean; trending: boolean; tmdb_id: number | null }) => void; onDelete: () => void }) {
  const [title, setTitle] = useState(movie.title), [tmdb, setTmdb] = useState(String(movie.tmdb_id ?? '')), [featured, setFeatured] = useState(movie.featured);
  return <div className="grid grid-cols-[48px_minmax(0,1fr)] gap-3 border border-border p-3 sm:flex sm:items-center">
    <img src={movie.poster} alt="" className="h-16 w-12 shrink-0 rounded object-cover" />
    <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
      <input aria-label="Title" className="min-w-0 flex-1" value={title} onChange={e => setTitle(e.target.value)} />
      <input aria-label="TMDB ID" className="w-28" inputMode="numeric" value={tmdb} onChange={e => setTmdb(e.target.value.replace(/\D/g, ''))} />
      <label className="flex items-center gap-1 text-sm"><input type="checkbox" checked={featured} onChange={e => setFeatured(e.target.checked)} />Featured</label>
      <Button size="sm" onClick={() => onSave({ id: movie.id, title, overview: movie.overview, featured, trending: movie.trending ?? false, tmdb_id: tmdb ? Number(tmdb) : null })}><Save />Save</Button>
      <Button size="sm" variant="ghost" asChild><Link to="/movie/$id" params={{ id: movie.id }}>View</Link></Button>
      <Button size="sm" variant="ghost" aria-label={`Delete ${movie.title}`} onClick={onDelete}><Trash2 /></Button>
    </div>
  </div>;
}
