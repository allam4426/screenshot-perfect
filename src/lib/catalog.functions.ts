import { createServerFn } from '@tanstack/react-start';
import { supabase } from '@/integrations/supabase/client';
import { initialMovies, type Movie } from './catalog';
export const getCatalog = createServerFn({method:'GET'}).handler(async ():Promise<Movie[]> => {
 const {data,error} = await supabase.from('movies').select('*').order('created_at',{ascending:true}).limit(500);
 if(error) throw new Error('The movie catalog could not be loaded. Please try again.');
 return (data??[]).map(row=>{const base=initialMovies.find(m=>m.id===row.id);return {id:row.id,title:row.title,year:row.year,rating:Number(row.rating),genres:row.genres,runtime:row.runtime,language:base?.language??row.language,kind:row.kind==='series'?'series':'movie',poster:row.poster||base?.poster||'',backdrop:row.backdrop||base?.backdrop||row.poster,overview:row.overview||base?.overview||'',cast:row.cast_members.length?row.cast_members:base?.cast??[],director:row.director||base?.director||'',featured:row.featured,tmdb_id:row.tmdb_id??base?.tmdb_id??null,trailer:row.trailer??base?.trailer??null,trending:row.trending,release_date:row.release_date};});
});
