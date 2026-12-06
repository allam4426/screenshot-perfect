import { createFileRoute } from '@tanstack/react-router';
import { BrowsePage } from '@/components/flix/browse';
import { catalogOptions,pageHead } from '@/lib/queries';
export const Route=createFileRoute('/latest')({
 loader: ({context})=>context.queryClient.ensureQueryData(catalogOptions),
 head:()=>pageHead('Latest Releases','Browse latest releases on Flix movie. Discover and filter movies and series by genre, year, rating, and language.'),
 component:Page,
});
function Page(){return <BrowsePage mode="latest" title="Latest Releases"/>}
