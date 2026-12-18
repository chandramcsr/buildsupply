'use client';
import { useEffect, useMemo, useState } from 'react';

type Offer = { id: string; supplier: string; city: string; state: string; unitPricePaise: number; minimumOrderQty: string; availableQty: string; unit: string; servicePincodes: string | null; leadTimeDays: number | null };
type Product = { id: string; name: string; slug: string; brand: string | null; description: string | null; unit: string; category: string; hsnCode: string | null; offers: Offer[] };
type CatalogItem = { key: string; name: string; category: string; unit: string; description: string; brand?: string | null; slug?: string; offers?: Offer[] };
const demo: CatalogItem[] = [
  { key: 'cement', name: 'OPC 53 Grade Cement', category: 'Cement & Concrete', unit: '50 kg bag', description: 'Brand and local availability to be confirmed' },
  { key: 'steel', name: 'TMT Steel Bar', category: 'Steel & TMT', unit: 'Per kg / tonne', description: 'Grade and diameter selected per requirement' },
  { key: 'blocks', name: 'AAC Blocks', category: 'Bricks & Blocks', unit: 'Per piece / pallet', description: 'Dimensions and density to be confirmed' },
  { key: 'sand', name: 'M-Sand', category: 'Sand & Aggregates', unit: 'Per cubic ft / load', description: 'Delivery quoted by location' },
];
const bestOffer = (offers: Offer[]) => [...offers].sort((a,b)=>a.unitPricePaise-b.unitPricePaise)[0];
const inr = (paise: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(paise / 100);

export default function CatalogClient() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [databaseAvailable, setDatabaseAvailable] = useState(false);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('ALL');

  useEffect(() => {
    fetch('/api/products', { cache: 'no-store' }).then(async (r) => {
      if (!r.ok) throw new Error('Catalog API unavailable');
      const data = await r.json();
      if (!Array.isArray(data.products)) throw new Error('Unexpected catalog response');
      setProducts(data.products);
      setDatabaseAvailable(true);
    }).catch(() => setDatabaseAvailable(false)).finally(() => setLoading(false));
  }, []);

  const items: CatalogItem[] = databaseAvailable
    ? products.map(p => ({ key: p.id, name: p.name, category: p.category || 'Construction material', unit: p.unit, description: p.description || '', brand: p.brand, slug: p.slug, offers: p.offers || [] }))
    : demo;
  const categories = useMemo(() => [...new Set(items.map(p => p.category))].sort(), [items]);
  const filtered = useMemo(() => {
    const term = search.trim().toLocaleLowerCase();
    return items.filter(p => (category === 'ALL' || p.category === category) &&
      (!term || [p.name, p.category, p.brand || '', p.description].some(v => v.toLocaleLowerCase().includes(term))));
  }, [items, search, category]);

  return <>
    <div className="mt-7 grid gap-3 rounded-2xl border border-stone-200 bg-white p-4 sm:grid-cols-[1fr_240px]">
      <label className="block"><span className="mb-1 block text-xs font-bold text-stone-600">Search materials</span><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search cement, TMT, brand or specification" className="w-full rounded-xl border border-stone-300 p-3 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"/></label>
      <label className="block"><span className="mb-1 block text-xs font-bold text-stone-600">Category</span><select value={category} onChange={e=>setCategory(e.target.value)} className="w-full rounded-xl border border-stone-300 bg-white p-3"><option value="ALL">All categories</option>{categories.map(c=><option key={c} value={c}>{c}</option>)}</select></label>
    </div>
    {loading && <p role="status" className="mt-5 text-sm text-stone-500">Checking the live catalog…</p>}
    {!loading && databaseAvailable && products.length === 0 && <p className="mt-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">The catalog database is connected, but no products have been published yet. Product listings will appear after supplier and admin setup.</p>}
    {!loading && !databaseAvailable && <p className="mt-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">Preview catalog: connect the BuildSupply Spring Boot API and Neon PostgreSQL database to display published product listings and supplier offers.</p>}
    {!loading && <p className="mt-5 text-sm text-stone-500">{filtered.length} {filtered.length === 1 ? 'item' : 'items'} {search || category !== 'ALL' ? 'match your filters' : 'shown'}</p>}
    <div className="mt-4 grid gap-4 sm:grid-cols-2">
      {!loading && filtered.map(p => {
        const offer = p.offers?.length ? bestOffer(p.offers) : undefined;
        return <article key={p.key} className="rounded-2xl border border-stone-200 bg-white p-6">
          <p className="text-xs font-bold uppercase tracking-wide text-emerald-800">{p.category}</p>
          <h2 className="mt-3 text-xl font-extrabold">{p.name}</h2>
          {p.brand && <p className="mt-1 text-sm text-stone-500">Brand: {p.brand}</p>}
          <p className="mt-2 text-sm text-stone-600">Selling unit: {p.unit}</p>
          {offer ? <><p className="mt-3 text-lg font-black text-emerald-800">{inr(offer.unitPricePaise)} <span className="text-xs font-medium text-stone-500">/ {offer.unit}</span></p><p className="mt-2 text-xs text-stone-500">{p.offers?.length} supplier offer(s) available · from {offer.city} · MOQ {offer.minimumOrderQty} {offer.unit}</p></> : <p className="mt-3 text-sm text-stone-500">{p.description || 'Request a supplier quotation for pricing.'}</p>}
          <div className="mt-5 flex flex-wrap gap-2">{p.slug && <a href={`/catalog/${encodeURIComponent(p.slug)}`} className="rounded-xl border border-stone-300 px-4 py-2 text-sm font-bold">View details</a>}<a href={`/contact?product=${encodeURIComponent(p.name)}`} className="rounded-xl bg-emerald-800 px-4 py-2 text-sm font-bold text-white">Request pricing</a></div>
        </article>;
      })}
      {!loading && filtered.length === 0 && <div className="rounded-2xl border border-dashed border-stone-300 p-8 text-center sm:col-span-2"><p className="font-bold">No matching materials</p><p className="mt-2 text-sm text-stone-500">Try another search or select all categories.</p><button type="button" onClick={()=>{setSearch('');setCategory('ALL');}} className="mt-4 rounded-xl border border-stone-300 px-4 py-2 text-sm font-bold">Clear filters</button></div>}
    </div>
  </>;
}
