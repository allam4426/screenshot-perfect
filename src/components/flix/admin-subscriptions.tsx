import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, X, FileText } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { expiryFrom, type Plan } from '@/lib/subscription';
const key = ['admin-subscriptions'];
export function AdminSubscriptions() {
  const qc = useQueryClient();
  const { data = [] } = useQuery({ queryKey: key, queryFn: async () => (await supabase.from('subscriptions').select('*').order('created_at', { ascending: false }).limit(200)).data ?? [] });
  async function viewSlip(path: string) { const { data: d, error } = await supabase.storage.from('payment-slips').createSignedUrl(path, 300); if (error || !d) { toast.error('Could not open the slip.'); return; } window.open(d.signedUrl, '_blank', 'noopener'); }
  async function decide(id: string, plan: string, approve: boolean) {
    const note = approve ? null : prompt('Reason for rejecting (optional)') ?? '';
    const now = new Date();
    const { error } = await supabase.from('subscriptions').update(approve ? { status: 'active', approved_at: now.toISOString(), expires_at: expiryFrom(plan as Plan, now).toISOString() } : { status: 'rejected', admin_note: note || null }).eq('id', id);
    if (error) toast.error('Could not update.'); else { toast.success(approve ? 'Approved' : 'Rejected'); void qc.invalidateQueries({ queryKey: key }); }
  }
  const pending = data.filter(s => s.status === 'pending'), active = data.filter(s => s.status === 'active' && s.expires_at && new Date(s.expires_at) > new Date());
  return <section className="mt-12"><h2 className="text-xl">Subscriptions</h2>
    <h3 className="mt-4 text-sm uppercase text-muted-foreground">Pending ({pending.length})</h3>
    <div className="mt-2 grid gap-2">{pending.length === 0 && <p className="text-sm text-muted-foreground">Nothing to review.</p>}{pending.map(s => <div key={s.id} className="flex flex-wrap items-center gap-3 border border-border p-3 text-sm"><div className="min-w-0 flex-1"><p className="truncate font-medium">{s.email}</p><p className="text-muted-foreground">{s.plan} · {s.currency} {s.amount} · {s.bank} · Ref {s.reference} · {new Date(s.created_at).toLocaleString()}</p></div><Button size="sm" variant="outline" onClick={() => viewSlip(s.slip_path)}><FileText />View slip</Button><Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => decide(s.id, s.plan, true)}><Check />Approve</Button><Button size="sm" variant="destructive" onClick={() => decide(s.id, s.plan, false)}><X />Reject</Button></div>)}</div>
    <h3 className="mt-6 text-sm uppercase text-muted-foreground">Active ({active.length})</h3>
    <div className="mt-2 grid gap-2">{active.map(s => <div key={s.id} className="flex flex-wrap justify-between gap-2 border border-border p-3 text-sm"><span className="truncate">{s.email} · {s.plan}</span><span className="text-muted-foreground">until {new Date(s.expires_at!).toLocaleDateString()}</span></div>)}</div>
  </section>;
}
