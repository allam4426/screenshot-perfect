import { createContext,useContext,useEffect,useState,type ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { isPremium as premium } from '@/lib/subscription';
type History={movie_id:string;position:number;duration:number;episode_id:string|null;season:number|null;episode:number|null};
type Sub={id:string;status:string;plan:string;expires_at:string|null;reference:string;created_at:string;admin_note:string|null};
type FlixState={user:User|null;authReady:boolean;isAdmin:boolean;isPremium:boolean;subs:Sub[];list:string[];history:History[];authOpen:boolean;openAuth:()=>void;closeAuth:()=>void;toggleList:(id:string)=>Promise<void>;refreshUserData:()=>Promise<void>};
const Context=createContext<FlixState|null>(null);
export function FlixProvider({children}:{children:ReactNode}) {
 const [user,setUser]=useState<User|null>(null),[authReady,setReady]=useState(false),[isAdmin,setAdmin]=useState(false),[list,setList]=useState<string[]>([]),[history,setHistory]=useState<History[]>([]),[authOpen,setAuthOpen]=useState(false),[subs,setSubs]=useState<Sub[]>([]);
 async function loadData(id:string) { const [saved,watched,roles,subsR]=await Promise.all([supabase.from('watchlists').select('movie_id').eq('user_id',id).order('created_at',{ascending:false}).limit(500),supabase.from('watch_history').select('movie_id,position,duration,episode_id,season,episode').eq('user_id',id).order('updated_at',{ascending:false}).limit(100),supabase.from('user_roles').select('role').eq('user_id',id),supabase.from('subscriptions').select('id,status,plan,expires_at,reference,created_at,admin_note').eq('user_id',id).order('created_at',{ascending:false}).limit(20)]);setSubs(subsR.data??[]);setList(saved.data?.map(v=>v.movie_id)??[]);setHistory(watched.data??[]);setAdmin(roles.data?.some(v=>v.role==='admin')??false); }
 useEffect(()=>{let active=true;supabase.auth.getSession().then(({data})=>{if(active){setUser(data.session?.user??null);setReady(true);if(data.session?.user)void loadData(data.session.user.id);}});const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,session)=>{setUser(session?.user??null);setReady(true);if(session?.user){setAuthOpen(false);setTimeout(()=>void loadData(session.user.id),0);}else{setAdmin(false);setSubs([]);setList([]);setHistory([]);}});return()=>{active=false;subscription.unsubscribe();};},[]);
 async function toggleList(id:string) { if(!user){setAuthOpen(true);return;}const exists=list.includes(id);const result=exists?await supabase.from('watchlists').delete().eq('user_id',user.id).eq('movie_id',id):await supabase.from('watchlists').insert({user_id:user.id,movie_id:id});if(result.error){toast.error('Could not update your list. Please try again.');return;}setList(prev=>exists?prev.filter(v=>v!==id):[id,...prev]);toast.success(exists?'Removed from My List':'Added to My List'); }
 return <Context.Provider value={{user,authReady,isAdmin,isPremium:isAdmin||premium(subs),subs,list,history,authOpen,openAuth:()=>setAuthOpen(true),closeAuth:()=>setAuthOpen(false),toggleList,refreshUserData:async()=>{if(user)await loadData(user.id);}}}>{children}</Context.Provider>;
}
export function useFlix(){const value=useContext(Context);if(!value)throw new Error('FlixProvider is required');return value;}
