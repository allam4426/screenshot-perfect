ALTER TABLE public.movies ADD COLUMN IF NOT EXISTS release_date text;
CREATE UNIQUE INDEX IF NOT EXISTS movies_kind_tmdb_id_key ON public.movies (kind, tmdb_id) WHERE tmdb_id IS NOT NULL;