import { createFileRoute } from '@tanstack/react-router';
import { BrowsePage } from '@/components/flix/browse';
import { catalogOptions,pageHead } from '@/lib/queries';
export const Route=createFileRoute('/languages')({
 loader: ({context})=>context.queryClient.ensureQueryData(catalogOptions),
 head:()=>pageHead('Explore by language','Browse explore by language on Flix movie. Discover and filter movies and series by genre, year, rating, and language.'),
 component:Page,
});
function Page(){return <BrowsePage mode="languages" title="Explore by language"/>}
