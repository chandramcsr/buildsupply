'use client';
import { FormEvent, useState } from 'react';

export default function ContactForm() {
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setNotice(null);
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    try {
      const response = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Submission failed.');
      setNotice({ type: 'success', text: result.message }); form.reset();
    } catch (error) {
      setNotice({ type: 'error', text: error instanceof Error ? error.message : 'Something went wrong.' });
    } finally { setBusy(false); }
  }
  const field = 'w-full rounded-xl border border-stone-300 bg-white p-3 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100';
  return <form onSubmit={submit} className="mt-8 space-y-4">
    <input name="name" required maxLength={160} placeholder="Your name" className={field}/>
    <input name="email" required type="email" maxLength={320} placeholder="Email address" className={field}/>
    <input name="phone" type="tel" maxLength={20} placeholder="Phone number (optional)" className={field}/>
    <input name="subject" maxLength={180} placeholder="Subject (optional)" className={field}/>
    <textarea name="message" required minLength={10} maxLength={5000} placeholder="What materials do you need? Include product, quantity and delivery pincode." rows={5} className={field}/>
    {notice && <p role="status" className={`rounded-xl p-3 text-sm ${notice.type === 'success' ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-700'}`}>{notice.text}</p>}
    <button disabled={busy} type="submit" className="rounded-xl bg-emerald-800 px-5 py-3 font-bold text-white disabled:opacity-60">{busy ? 'Sending…' : 'Send inquiry'}</button>
  </form>;
}
