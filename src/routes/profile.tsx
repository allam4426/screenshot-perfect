import {createFileRoute} from '@tanstack/react-router';
import {ProfilePage} from '@/components/flix/profile';
import {catalogOptions,pageHead} from '@/lib/queries';
export const Route=createFileRoute('/profile')({loader:({context})=>context.queryClient.ensureQueryData(catalogOptions),head:()=>pageHead('Your profile','Manage your Flix movie profile and revisit recently watched stories.'),component:ProfilePage});
