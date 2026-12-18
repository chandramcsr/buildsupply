'use client';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';

type Offer = { id: string; supplier: string; city: string; state: string; unitPricePaise: number; minimumOrderQty: string; availableQty: string; unit: string; servicePincodes: string | null; leadTimeDays: number | null };
type Product = { id: string; name: string; slug: string; brand: string | null; description: string | null; unit: string; category: string; hsnCode: string | null; offers: Offer[] };
const inr = (paise: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(paise / 100);

export default function ProductDetail({ slug }: { slug: string }) {
  const [product, setProduct] = useState<Product | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const response = await fetch(`/api/products/${encodeURIComponent(slug)}`, { cache: 'no-store' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || data.message || 'Unable to load product details.');
      setProduct(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to load product details.');
    } finally { setLoading(false); }
  }, [slug]);
  useEffect(() => { void load(); }, [load]);

  if (loading) return <p role="status" className="mt-8 text-sm text-stone-500">Loading product details…</p>;
  if (error || !product) return <div className="mt-8 rounded-2xl border border-stone-200 bg-white p-6"><p role="alert" className="text-sm text-red-700">{error || 'Product not found.'}</p><button onClick={load} className="mt-4 rounded-xl border border-stone-300 px-4 py-2 text-sm font-bold">Try again</button></div>;

  return <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
    <section>
      <p className="text-xs font-bold uppercase tracking-widest text-emerald-800">{product.category}</p>
      <h1 className="mt-3 text-3xl font-black md:text-4xl">{product.name}</h1>
      {product.brand && <p className="mt-2 text-stone-600">Brand: {product.brand}</p>}
      <p className="mt-5 leading-7 text-stone-600">{product.description || 'Contact us to confirm specifications and local availability.'}</p>
      <div className="mt-7 grid gap-3 rounded-2xl bg-white p-5 sm:grid-cols-2">
        <div><p className="text-xs font-semibold uppercase text-stone-500">Selling unit</p><p className="mt-1 font-bold">{product.unit}</p></div>
        {product.hsnCode && <div><p className="text-xs font-semibold uppercase text-stone-500">HSN code</p><p className="mt-1 font-bold">{product.hsnCode}</p></div>}
      </div>
      <div className="mt-10 flex items-center justify-between gap-3"><h2 className="text-2xl font-black">Supplier offers</h2><span className="text-sm text-stone-500">{product.offers?.length || 0} available</span></div>
      {product.offers?.length ? <div className="mt-4 space-y-3">{[...product.offers].sort((a,b)=>a.unitPricePaise-b.unitPricePaise).map(offer=><article key={offer.id} className="rounded-2xl border border-stone-200 bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-extrabold">{offer.supplier}</h3><p className="mt-1 text-sm text-stone-500">{offer.city}, {offer.state}</p></div><p className="text-xl font-black text-emerald-800">{inr(offer.unitPricePaise)} <span className="text-xs font-medium text-stone-500">/ {offer.unit}</span></p></div>
        <div className="mt-4 grid gap-2 text-sm text-stone-600 sm:grid-cols-2"><p>Minimum order: <strong>{offer.minimumOrderQty} {offer.unit}</strong></p><p>Available quantity: <strong>{offer.availableQty} {offer.unit}</strong></p>{offer.leadTimeDays !== null && <p>Lead time: <strong>{offer.leadTimeDays} days</strong></p>}{offer.servicePincodes && <p className="sm:col-span-2">Service pincodes: {offer.servicePincodes}</p>}</div>
        <Link href={`/contact?product=${encodeURIComponent(product.name)}&supplier=${encodeURIComponent(offer.supplier)}`} className="mt-4 inline-block rounded-xl bg-emerald-800 px-4 py-2 text-sm font-bold text-white">Request this offer</Link>
      </article>)}</div> : <p className="mt-4 rounded-2xl bg-amber-50 p-5 text-sm text-amber-900">No supplier offers are published yet. Send an inquiry and our team can help confirm availability and pricing.</p>}
    </section>
    <aside className="h-fit rounded-2xl border border-stone-200 bg-white p-6"><p className="text-sm font-bold text-emerald-800">Need a bulk quote?</p><h2 className="mt-2 text-xl font-black">Get pricing for your project</h2><p className="mt-3 text-sm leading-6 text-stone-600">Share your quantity and delivery pincode so supplier availability and freight can be confirmed.</p><Link href={`/contact?product=${encodeURIComponent(product.name)}`} className="mt-6 block rounded-xl bg-emerald-800 px-4 py-3 text-center text-sm font-bold text-white">Request bulk pricing</Link><Link href="/catalog" className="mt-3 block text-center text-sm font-bold text-emerald-800">Back to catalog</Link></aside>
  </div>;
}
