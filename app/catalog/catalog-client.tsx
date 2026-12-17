'use client';
import { useEffect, useState } from 'react';

type Offer = { id: string; supplier: string; city: string; state: string; unitPricePaise: number; minimumOrderQty: string; availableQty: string; unit: string; servicePincodes: string | null; leadTimeDays: number | null };
type Product = { id: string; name: string; slug: string; brand: string | null; description: string | null; unit: string; category: string; hsnCode: string | null; offers: Offer[] };
const demo = [
  { name: 'OPC 53 Grade Cement', category: 'Cement & Concrete', unit: '50 kg bag', note: 'Brand and local availability to be confirmed' },
  { name: 'TMT Steel Bar', category: 'Steel & TMT', unit: 'Per kg / tonne', note: 'Grade and diameter selected per requirement' },
  { name: 'AAC Blocks', category: 'Bricks & Blocks', unit: 'Per piece / pallet', note: 'Dimensions and density to be confirmed' },
  { name: 'M-Sand', category: 'Sand & Aggregates', unit: 'Per cubic ft / load', note: 'Delivery quoted by location' },
];
const bestOffer = (offers: Offer[]) => [...offers].sort((a,b)=>a.unitPricePaise-b.unitPricePaise)[0];
const inr = (paise: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(paise / 100);

export default function CatalogClient() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [databaseAvailable, setDatabaseAvailable] = useState(false);
  useEffect(() => {
    fetch('/api/products').then(async (r) => {
      if (!r.ok) throw new Error('Catalog API unavailable');
      const data = await r.json(); setProducts(data.products || []); setDatabaseAvailable(true);
    }).catch(() => setDatabaseAvailable(false)).finally(() => setLoading(false));
  }, []);
  return <>
    {loading && <p className="mt-5 text-sm text-stone-500">Checking the live catalog…</p>}
    {!loading && databaseAvailable && products.length === 0 && <p className="mt-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">The catalog database is connected, but no products have been published yet. Product listings will appear after supplier and admin setup.</p>}
    {!loading && !databaseAvailable && <p className="mt-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">Preview catalog: connect the BuildSupply Spring Boot API and Neon PostgreSQL database to display published product listings and supplier offers.</p>}
    <div className="mt-6 grid gap-4 sm:grid-cols-2">
      {databaseAvailable ? products.map((p) => <article key={p.id} className="rounded-2xl border border-stone-200 bg-white p-6">
        <p className="text-xs font-bold uppercase tracking-wide text-emerald-800">{p.category || 'Construction material'}</p>
        <h2 className="mt-3 text-xl font-extrabold">{p.name}</h2>
        {p.brand && <p className="mt-1 text-sm text-stone-500">Brand: {p.brand}</p>}
        <p className="mt-2 text-sm text-stone-600">Selling unit: {p.unit}</p>
        {p.offers?.length ? <><p className="mt-3 text-lg font-black text-emerald-800">{inr(bestOffer(p.offers).unitPricePaise)} <span className="text-xs font-medium text-stone-500">/ {bestOffer(p.offers).unit}</span></p><p className="mt-2 text-xs text-stone-500">{p.offers.length} supplier offer(s) available · from {bestOffer(p.offers).city}</p></> : <p className="mt-3 text-sm text-stone-500">Request a supplier quotation for pricing.</p>}
        <a href={`/contact?product=${encodeURIComponent(p.name)}`} className="mt-5 inline-block rounded-xl bg-emerald-800 px-4 py-2 text-sm font-bold text-white">Request pricing</a>
      </article>) : demo.map((p) => <article key={p.name} className="rounded-2xl border border-stone-200 bg-white p-6">
        <p className="text-xs font-bold uppercase tracking-wide text-emerald-800">{p.category}</p><h2 className="mt-3 text-xl font-extrabold">{p.name}</h2>
        <p className="mt-2 text-sm text-stone-600">Selling unit: {p.unit}</p><p className="mt-3 text-sm text-stone-500">{p.note}</p>
        <a href={`/contact?product=${encodeURIComponent(p.name)}`} className="mt-5 inline-block rounded-xl bg-emerald-800 px-4 py-2 text-sm font-bold text-white">Request pricing</a>
      </article>)}
    </div>
  </>;
}
