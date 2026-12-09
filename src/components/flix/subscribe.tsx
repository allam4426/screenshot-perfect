import { useState } from 'react';
import { Copy, Crown, Upload, Clock, CheckCircle2, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { BANKS, PRICES, slipError, type Bank, type Currency, type Plan } from '@/lib/subscription';
import { useFlix } from './context';
const fmt = (c: Currency, n: number) => `${c} ${n.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
export function SubscribePage() {
  const { user, authReady, openAuth, subs, isPremium, refreshUserData } = useFlix();
  const [plan, setPlan] = useState<Plan>('monthly'), [currency, setCurrency] = useState<Currency>('MVR'), [bank, setBank] = useState<Bank>('BML'), [file, setFile] = useState<File | null>(null), [busy, setBusy] = useState(false);
  if (!authReady) return <main className="page-width pt-40" />;
  if (!user) return <main className="page-width pt-40 text-center"><Crown className="mx-auto size-12 text-primary" /><h1 className="mt-4 text-3xl">Flix Premium</h1><p className="mt-2 text-muted-foreground">Sign in to subscribe.</p><Button className="mt-6" onClick={openAuth}>Sign in</Button></main>;
  const latest = subs[0], active = subs.find(s => s.status === 'active' && s.expires_at && new Date(s.expires_at) > new Date());
  const pending = latest?.status === 'pending' ? latest : null;
  const acct = BANKS[bank], number = acct.accounts[currency];
  async function submit(e: React.FormEvent) {
    e.preventDefault(); if (!user || !file) return;
    const err = slipError(file); if (err) { toast.error(err); return; }
    setBusy(true);
    const path = `${user.id}/${Date.now()}-${file.name.replace(/[^\w.-]/g, '_')}`;
    const up = await supabase.storage.from('payment-slips').upload(path, file, { contentType: file.type });
    if (up.error) { setBusy(false); toast.error('Could not upload your slip. Please try again.'); return; }
    const { error } = await supabase.from('subscriptions').insert({ user_id: user.id, email: user.email ?? '', plan, currency, amount: PRICES[plan][currency], bank, slip_path: path });
    setBusy(false);
    if (error) { toast.error('Could not submit your payment. Please try again.'); return; }
    toast.success('Payment submitted for verification'); setFile(null); await refreshUserData();
  }
  return <main className="page-width pt-28 pb-16 md:pt-36">
    <h1 className="flex items-center gap-3 text-3xl font-semibold"><Crown className="text-primary" />Flix Premium</h1>
    {active && <div className="mt-6 flex items-center gap-3 border border-border bg-card p-4"><CheckCircle2 className="shrink-0 text-green-500" /><p>Premium is active until <b>{new Date(active.expires_at!).toLocaleDateString()}</b>.</p></div>}
    {!active && isPremium && <p className="mt-4 text-sm text-muted-foreground">Admins can watch everything without a subscription.</p>}
    {latest?.status === 'rejected' && !active && <div className="mt-6 flex items-start gap-3 border border-border bg-card p-4"><XCircle className="shrink-0 text-primary" /><p>Your last payment ({latest.reference}) was not approved.{latest.admin_note ? ` Note: ${latest.admin_note}` : ''} You can submit a new slip below.</p></div>}
    {pending ? <div className="mt-8 max-w-xl border border-border bg-card p-6"><Clock className="size-10 text-primary" /><h2 className="mt-3 text-xl font-semibold">Pending verification</h2><p className="mt-2 text-sm text-muted-foreground">Reference <b className="text-foreground">{pending.reference}</b> · submitted {new Date(pending.created_at).toLocaleString()}</p><p className="mt-3 text-sm">We're checking your transfer. Premium switches on as soon as it's approved.</p></div>
    : <form onSubmit={submit} className="mt-8 grid max-w-3xl gap-8">
      <section><h2 className="mb-3 text-lg">1. Choose a plan</h2><div className="grid gap-3 sm:grid-cols-2">{(['monthly', 'yearly'] as Plan[]).map(p => <button type="button" key={p} onClick={() => setPlan(p)} className={`border p-5 text-left ${plan === p ? 'border-primary bg-card' : 'border-border'}`}><p className="text-sm uppercase text-muted-foreground">{p}</p><p className="mt-1 text-2xl font-semibold">{fmt(currency, PRICES[p][currency])}</p><p className="text-xs text-muted-foreground">{p === 'monthly' ? '30 days' : '365 days · 2 months free'}</p></button>)}</div>
        <div className="mt-3 flex gap-2">{(['MVR', 'USD'] as Currency[]).map(c => <Button type="button" size="sm" key={c} variant={currency === c ? 'default' : 'outline'} onClick={() => setCurrency(c)}>{c}</Button>)}</div></section>
      <section><h2 className="mb-3 text-lg">2. Transfer to</h2><div className="flex gap-2">{(Object.keys(BANKS) as Bank[]).map(b => <Button type="button" key={b} variant={bank === b ? 'default' : 'outline'} onClick={() => setBank(b)}>{BANKS[b].name}</Button>)}</div>
        <div className="mt-4 border border-border bg-card p-5 text-sm"><p className="text-muted-foreground">{acct.name} · {currency} account</p><div className="mt-2 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3"><p className="truncate font-mono text-xl">{number}</p><Button type="button" size="sm" variant="secondary" onClick={() => { void navigator.clipboard.writeText(number); toast.success('Account number copied'); }}><Copy />Copy</Button></div><p className="mt-2">Name: {acct.holder}</p><p className="mt-1">Amount: <b>{fmt(currency, PRICES[plan][currency])}</b></p></div></section>
      <section><h2 className="mb-3 text-lg">3. Upload your payment slip</h2><label className="flex cursor-pointer flex-col items-center gap-2 border border-dashed border-border p-8 text-center text-sm"><Upload className="text-muted-foreground" />{file ? file.name : 'JPG, PNG, WEBP or PDF, up to 5 MB'}<input type="file" className="sr-only" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={e => { const f = e.target.files?.[0] ?? null; if (f) { const er = slipError(f); if (er) { toast.error(er); return; } } setFile(f); }} /></label></section>
      <Button type="submit" size="lg" disabled={!file || busy}>{busy ? 'Submitting…' : 'Submit payment'}</Button>
    </form>}
  </main>;
}
