import {createFileRoute} from '@tanstack/react-router';
import {PlayerPage} from '@/components/flix/player';
import {catalogOptions,pageHead} from '@/lib/queries';
export const Route=createFileRoute('/watch/$id')({loader:({context})=>context.queryClient.ensureQueryData(catalogOptions),head:({loaderData,params})=>pageHead(`Watch ${loaderData?.find(m=>m.id===params.id)?.title??'movie'}`,'Watch movies and episodes from authorized streaming sources on Flix movie.'),component:Page});
function Page(){const {id}=Route.useParams();return <PlayerPage id={id}/>}
