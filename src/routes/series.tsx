import { createFileRoute } from '@tanstack/react-router';
import { BrowsePage } from '@/components/flix/browse';
import { catalogOptions,pageHead } from '@/lib/queries';
export const Route=createFileRoute('/series')({
 loader: ({context})=>context.queryClient.ensureQueryData(catalogOptions),
 head:()=>pageHead('TV Series','Browse tv series on Flix movie. Discover and filter movies and series by genre, year, rating, and language.'),
 component:Page,
});
function Page(){return <BrowsePage mode="series" title="TV Series"/>}
