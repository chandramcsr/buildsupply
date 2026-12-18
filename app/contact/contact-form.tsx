'use client';
import { FormEvent, useEffect, useState } from 'react';

export default function ContactForm() {
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const product = params.get('product');
    const supplier = params.get('supplier');
    if (product) {
      setSubject(`Pricing request: ${product.slice(0, 140)}`);
      setMessage(`I'm interested in ${product}${supplier ? ` from ${supplier}` : ''}. Please confirm pricing, minimum order quantity, availability and delivery details.\n\nProject quantity:\nDelivery city / pincode:\nPreferred delivery date:`);
    }
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setNotice(null);
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    try {
      const response = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Submission failed.');
      setNotice({ type: 'success', text: result.message || 'Thanks. Your inquiry has been received.' });
      form.reset(); setSubject(''); setMessage('');
    } catch (error) {
      setNotice({ type: 'error', text: error instanceof Error ? error.message : 'Something went wrong.' });
    } finally { setBusy(false); }
  }
  const field = 'w-full rounded-xl border border-stone-300 bg-white p-3 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100';
  return <form onSubmit={submit} className="mt-8 space-y-4">
    <label className="block"><span className="mb-1 block text-sm font-semibold">Your name</span><input name="name" required maxLength={160} placeholder="Full name" autoComplete="name" className={field}/></label>
    <label className="block"><span className="mb-1 block text-sm font-semibold">Email address</span><input name="email" required type="email" maxLength={320} placeholder="you@example.com" autoComplete="email" className={field}/></label>
    <label className="block"><span className="mb-1 block text-sm font-semibold">Phone number <span className="font-normal text-stone-500">(optional)</span></span><input name="phone" type="tel" maxLength={20} placeholder="Phone number" autoComplete="tel" className={field}/></label>
    <label className="block"><span className="mb-1 block text-sm font-semibold">Subject <span className="font-normal text-stone-500">(optional)</span></span><input name="subject" maxLength={180} value={subject} onChange={e=>setSubject(e.target.value)} placeholder="What is this about?" className={field}/></label>
    <label className="block"><span className="mb-1 block text-sm font-semibold">Your requirements</span><textarea name="message" required minLength={10} maxLength={5000} value={message} onChange={e=>setMessage(e.target.value)} placeholder="Include material, quantity and delivery pincode." rows={7} className={field}/></label>
    {notice && <p role="status" aria-live="polite" className={`rounded-xl p-3 text-sm ${notice.type === 'success' ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-700'}`}>{notice.text}</p>}
    <button disabled={busy} type="submit" className="rounded-xl bg-emerald-800 px-5 py-3 font-bold text-white disabled:opacity-60">{busy ? 'Sending…' : 'Send inquiry'}</button>
  </form>;
}
