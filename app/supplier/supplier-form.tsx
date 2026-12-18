'use client';
import { useCallback, useEffect, useState, type FormEvent } from 'react';

type Profile = { id: string; businessName: string; gstin: string | null; phone: string | null; city: string; state: string; status: 'PENDING' | 'VERIFIED' | 'REJECTED' | 'SUSPENDED' };
type Product = { id: string; name: string; slug: string; category: string; unit: string };
type Offer = { id: string; productId: string; productName: string; productSlug: string; unitPricePaise: number; minimumOrderQty: string; availableQty: string; unit: string; servicePincodes: string | null; leadTimeDays: number | null; active: boolean };
const field = 'w-full rounded-xl border border-stone-300 bg-white p-3 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100';
const inr = (paise: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(paise / 100);

export default function SupplierForm() {
  const [businessName,setBusinessName]=useState(''); const [gstin,setGstin]=useState(''); const [phone,setPhone]=useState(''); const [city,setCity]=useState(''); const [state,setState]=useState('');
  const [profile,setProfile]=useState<Profile|null>(null); const [offers,setOffers]=useState<Offer[]>([]); const [products,setProducts]=useState<Product[]>([]);
  const [error,setError]=useState(''); const [authMessage,setAuthMessage]=useState(''); const [notice,setNotice]=useState(''); const [busy,setBusy]=useState(false); const [loading,setLoading]=useState(true);
  const [productId,setProductId]=useState(''); const [price,setPrice]=useState(''); const [minimum,setMinimum]=useState('1'); const [quantity,setQuantity]=useState('0'); const [unit,setUnit]=useState(''); const [pincodes,setPincodes]=useState(''); const [leadTime,setLeadTime]=useState('');
  const [editingOfferId,setEditingOfferId]=useState<string|null>(null);

  const loadOffers = useCallback(async () => {
    const response = await fetch('/api/suppliers/offers', { cache: 'no-store' });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || data.message || 'Unable to load supplier offers.');
    setOffers(Array.isArray(data) ? data : []);
  }, []);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const response = await fetch('/api/suppliers/me', { cache: 'no-store' });
        if (response.ok) {
          const data = await response.json();
          if (!active) return;
          setProfile(data);
          const [offerResponse, productResponse] = await Promise.all([
            fetch('/api/suppliers/offers', { cache: 'no-store' }),
            fetch('/api/products', { cache: 'no-store' })
          ]);
          const [offerData, productData] = await Promise.all([offerResponse.json(), productResponse.json()]);
          if (!active) return;
          if (offerResponse.ok) setOffers(Array.isArray(offerData) ? offerData : []);
          if (productResponse.ok && Array.isArray(productData.products)) setProducts(productData.products);
        } else if (response.status === 401) {
          setAuthMessage('Sign in with a supplier account to submit your business profile and manage offers.');
        } else if (response.status === 403) {
          setAuthMessage('This account does not have the supplier role. Create a supplier account or sign in with an existing supplier account.');
        } else if (response.status !== 404) {
          const data = await response.json().catch(() => ({}));
          throw new Error(data.error || data.message || 'Unable to load supplier profile.');
        }
      } catch (e) { if (active) setError(e instanceof Error ? e.message : 'Unable to load supplier dashboard.'); }
      finally { if (active) setLoading(false); }
    }
    void load();
    return () => { active = false; };
  }, []);

  async function submitProfile(e: FormEvent) {
    e.preventDefault(); setBusy(true); setError(''); setNotice('');
    try {
      const response = await fetch('/api/suppliers', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ businessName, gstin, phone, city, state }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || data.message || 'Unable to submit supplier profile.');
      setProfile(data); setNotice('Your supplier profile has been submitted for review.');
      const [offerResponse, productResponse] = await Promise.all([fetch('/api/suppliers/offers'), fetch('/api/products')]);
      const [offerData, productData] = await Promise.all([offerResponse.json(), productResponse.json()]);
      if (offerResponse.ok && Array.isArray(offerData)) setOffers(offerData);
      if (productResponse.ok && Array.isArray(productData.products)) setProducts(productData.products);
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to submit supplier profile.'); }
    finally { setBusy(false); }
  }

  function editOffer(offer: Offer) {
    setEditingOfferId(offer.id);
    setProductId(offer.productId);
    setPrice((offer.unitPricePaise / 100).toFixed(2));
    setMinimum(String(offer.minimumOrderQty));
    setQuantity(String(offer.availableQty));
    setUnit(offer.unit);
    setPincodes(offer.servicePincodes || '');
    setLeadTime(offer.leadTimeDays === null ? '' : String(offer.leadTimeDays));
    setError('');
    setNotice('');
  }

  async function toggleOffer(offer: Offer) {
    setBusy(true); setError(''); setNotice('');
    try {
      const response = await fetch(`/api/suppliers/offers/${offer.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active: !offer.active })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || data.message || 'Unable to update offer status.');
      await loadOffers();
      setNotice(offer.active ? 'Offer paused and removed from the public catalog.' : 'Offer is active and visible in the public catalog.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to update offer status.');
    } finally {
      setBusy(false);
    }
  }

  async function submitOffer(e: FormEvent) {
    e.preventDefault(); setBusy(true); setError(''); setNotice('');
    const priceValue = Number(price);
    const minimumValue = Number(minimum);
    const quantityValue = Number(quantity);
    if (!Number.isFinite(priceValue) || priceValue < 0 || Math.round(priceValue * 100) !== priceValue * 100 || !Number.isSafeInteger(Math.round(priceValue * 100))) {
      setError('Enter a valid price with up to two decimal places.'); setBusy(false); return;
    }
    if (!Number.isFinite(minimumValue) || minimumValue <= 0 || !Number.isFinite(quantityValue) || quantityValue < 0) {
      setError('Enter a positive minimum order quantity and a non-negative available quantity.'); setBusy(false); return;
    }
    try {
      const editing = editingOfferId !== null;
      const response = await fetch(editing ? `/api/suppliers/offers/${editingOfferId}` : '/api/suppliers/offers', { method: editing ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...(editing ? {} : { productId }), unitPricePaise: Math.round(priceValue * 100), minimumOrderQty: minimumValue, availableQty: quantityValue, unit, servicePincodes: pincodes, leadTimeDays: leadTime ? Number(leadTime) : null }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || data.message || (editing ? 'Unable to update offer.' : 'Unable to publish offer.'));
      await loadOffers(); setNotice(editing ? 'Your supplier offer has been updated.' : 'Your supplier offer has been published.'); setEditingOfferId(null); setProductId(''); setPrice(''); setMinimum('1'); setQuantity('0'); setPincodes(''); setLeadTime('');
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to publish offer.'); }
    finally { setBusy(false); }
  }

  if (loading) return <p role="status" className="mt-8 text-sm text-stone-500">Loading your supplier workspace…</p>;
  if (!profile && authMessage) return <div className="mt-8 rounded-2xl border border-stone-200 bg-white p-6"><p className="text-sm text-stone-600">{authMessage}</p><div className="mt-5 flex flex-wrap gap-3"><a href="/login" className="rounded-xl border border-stone-300 px-4 py-2 text-sm font-bold">Sign in</a><a href="/signup" className="rounded-xl bg-emerald-800 px-4 py-2 text-sm font-bold text-white">Create supplier account</a></div></div>;
  if (!profile) return <form onSubmit={submitProfile} className="mt-8 grid gap-3 sm:grid-cols-2">
    <label className="block sm:col-span-2"><span className="mb-1 block text-sm font-semibold">Business / legal name</span><input required maxLength={200} value={businessName} onChange={e=>setBusinessName(e.target.value)} className={field}/></label>
    <label className="block"><span className="mb-1 block text-sm font-semibold">GSTIN (optional)</span><input maxLength={15} value={gstin} onChange={e=>setGstin(e.target.value.toUpperCase())} className={field}/></label>
    <label className="block"><span className="mb-1 block text-sm font-semibold">Phone number</span><input maxLength={20} value={phone} onChange={e=>setPhone(e.target.value)} className={field}/></label>
    <label className="block"><span className="mb-1 block text-sm font-semibold">City</span><input required maxLength={100} value={city} onChange={e=>setCity(e.target.value)} className={field}/></label>
    <label className="block"><span className="mb-1 block text-sm font-semibold">State</span><input required maxLength={100} value={state} onChange={e=>setState(e.target.value)} className={field}/></label>
    {error && <p role="alert" className="text-sm text-red-700 sm:col-span-2">{error}</p>}
    <button disabled={busy} className="rounded-xl bg-emerald-800 p-3 font-bold text-white disabled:opacity-60 sm:col-span-2">{busy?'Submitting…':'Submit supplier profile'}</button>
  </form>;

  return <div className="mt-8 space-y-8">
    <section className="rounded-2xl border border-stone-200 bg-white p-6">
      <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-widest text-stone-500">Supplier account</p><h2 className="mt-2 text-xl font-black">{profile.businessName}</h2><p className="mt-1 text-sm text-stone-500">{profile.city}, {profile.state}</p></div><span className={`rounded-full px-3 py-1 text-xs font-bold ${profile.status==='VERIFIED'?'bg-emerald-100 text-emerald-900':profile.status==='REJECTED'||profile.status==='SUSPENDED'?'bg-red-100 text-red-800':'bg-amber-100 text-amber-900'}`}>{profile.status}</span></div>
      <p className="mt-4 text-sm leading-6 text-stone-600">{profile.status==='VERIFIED'?'Your business is verified. You can publish and manage supplier offers below.':profile.status==='PENDING'?'Your profile is awaiting administrator review. You can prepare your product information, but offers cannot be published until verification is complete.':'Your supplier account is not currently approved to publish offers. Please contact BuildSupply support for next steps.'}</p>
    </section>
    {profile.status==='VERIFIED' && <section className="rounded-2xl border border-stone-200 bg-white p-6">
      <h2 className="text-xl font-black">{editingOfferId ? 'Edit product offer' : 'Publish a product offer'}</h2>
      <p className="mt-1 text-sm text-stone-500">Choose an existing catalog product and provide your price, MOQ and availability.</p>
      {products.length===0 ? <p className="mt-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">There are no catalog products available yet. Contact an administrator to add products first.</p> : <form onSubmit={submitOffer} className="mt-5 grid gap-3 sm:grid-cols-2">
        <label className="block sm:col-span-2"><span className="mb-1 block text-sm font-semibold">Product</span><select required disabled={editingOfferId!==null} value={productId} onChange={e=>{setProductId(e.target.value);const p=products.find(x=>x.id===e.target.value);setUnit(p?.unit||'');}} className={field}><option value="">Select a catalog product</option>{products.map(p=><option key={p.id} value={p.id}>{p.name} · {p.category}</option>)}</select></label>
        <label className="block"><span className="mb-1 block text-sm font-semibold">Unit price (₹)</span><input required inputMode="decimal" value={price} onChange={e=>setPrice(e.target.value)} placeholder="e.g. 385.00" className={field}/></label>
        <label className="block"><span className="mb-1 block text-sm font-semibold">Selling unit</span><input required maxLength={30} value={unit} onChange={e=>setUnit(e.target.value)} placeholder="e.g. 50 kg bag" className={field}/></label>
        <label className="block"><span className="mb-1 block text-sm font-semibold">Minimum order quantity</span><input required type="number" min="0.001" step="0.001" value={minimum} onChange={e=>setMinimum(e.target.value)} className={field}/></label>
        <label className="block"><span className="mb-1 block text-sm font-semibold">Available quantity</span><input required type="number" min="0" step="0.001" value={quantity} onChange={e=>setQuantity(e.target.value)} className={field}/></label>
        <label className="block"><span className="mb-1 block text-sm font-semibold">Delivery pincodes (optional)</span><input maxLength={1000} value={pincodes} onChange={e=>setPincodes(e.target.value)} placeholder="Comma-separated pincodes" className={field}/></label>
        <label className="block"><span className="mb-1 block text-sm font-semibold">Lead time in days (optional)</span><input type="number" min="0" step="1" value={leadTime} onChange={e=>setLeadTime(e.target.value)} className={field}/></label>
        <div className="flex gap-2 sm:col-span-2"><button disabled={busy||!productId} className="flex-1 rounded-xl bg-emerald-800 p-3 font-bold text-white disabled:opacity-60">{busy?'Saving…':editingOfferId?'Save changes':'Publish offer'}</button>{editingOfferId&&<button type="button" disabled={busy} onClick={()=>{setEditingOfferId(null);setProductId('');setPrice('');setMinimum('1');setQuantity('0');setUnit('');setPincodes('');setLeadTime('');}} className="rounded-xl border border-stone-300 px-4 font-bold disabled:opacity-50">Cancel</button>}</div>
      </form>}
    </section>}
    <section><div className="flex items-center justify-between gap-3"><h2 className="text-xl font-black">Your product offers</h2><button type="button" onClick={()=>loadOffers().catch(e=>setError(e.message))} className="text-sm font-bold text-emerald-800">Refresh</button></div>
      {offers.length===0 ? <p className="mt-4 rounded-xl border border-dashed border-stone-300 p-6 text-sm text-stone-500">You have not published any offers yet.</p> : <div className="mt-4 space-y-3">{offers.map(o=><article key={o.id} className="rounded-2xl border border-stone-200 bg-white p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-extrabold">{o.productName}</h3><p className="mt-1 text-xs text-stone-500">{o.active?'Active offer':'Inactive offer'} · {o.unit}</p></div><p className="text-lg font-black text-emerald-800">{inr(o.unitPricePaise)}</p></div><div className="mt-3 flex flex-wrap gap-2"><button type="button" disabled={busy||profile.status!=='VERIFIED'} onClick={()=>editOffer(o)} className="rounded-lg border border-stone-300 px-3 py-2 text-xs font-bold disabled:opacity-50">Edit offer</button><button type="button" disabled={busy||profile.status!=='VERIFIED'} onClick={()=>void toggleOffer(o)} className="rounded-lg border border-stone-300 px-3 py-2 text-xs font-bold disabled:opacity-50">{o.active?'Pause offer':'Resume offer'}</button></div><div className="mt-3 grid gap-2 text-sm text-stone-600 sm:grid-cols-2"><p>MOQ: <strong>{o.minimumOrderQty} {o.unit}</strong></p><p>Available: <strong>{o.availableQty} {o.unit}</strong></p>{o.leadTimeDays!==null&&<p>Lead time: <strong>{o.leadTimeDays} days</strong></p>}{o.servicePincodes&&<p>Delivery pincodes: {o.servicePincodes}</p>}</div></article>)}</div>}
    </section>
    {error&&<p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    {notice&&<p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">{notice}</p>}
  </div>;
}
