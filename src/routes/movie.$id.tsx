import {createFileRoute} from '@tanstack/react-router';
import {DetailsPage} from '@/components/flix/details';
import {catalogOptions,pageHead} from '@/lib/queries';
export const Route=createFileRoute('/movie/$id')({loader:({context})=>context.queryClient.ensureQueryData(catalogOptions),head:({loaderData,params})=>{const movie=loaderData?.find(m=>m.id===params.id);return pageHead(movie?.title??'Movie details',movie?.overview??'Explore movie details on Flix movie.');},component:Page});
function Page(){const {id}=Route.useParams();return <DetailsPage id={id}/>}
