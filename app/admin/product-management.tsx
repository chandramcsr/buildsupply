'use client';
import { useEffect,useState,type FormEvent } from 'react';
type Category={id:string;name:string;slug:string};
const field='w-full rounded-xl border border-stone-300 bg-white p-3 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100';
export default function AdminProductManagement(){
 const [categories,setCategories]=useState<Category[]>([]);
 const [name,setName]=useState('');const [slug,setSlug]=useState('');const [brand,setBrand]=useState('');const [description,setDescription]=useState('');const [categoryId,setCategoryId]=useState('');const [unit,setUnit]=useState('');const [hsn,setHsn]=useState('');
 const [busy,setBusy]=useState(false);const [error,setError]=useState('');const [notice,setNotice]=useState('');
 useEffect(()=>{fetch('/api/categories',{cache:'no-store'}).then(async r=>{const d=await r.json();if(!r.ok)throw new Error(d.error||'Unable to load categories');setCategories(Array.isArray(d)?d:[]);}).catch(e=>setError(e instanceof Error?e.message:'Unable to load categories'));},[]);
 function updateName(value:string){setName(value);setSlug(value.toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''));}
 async function submit(e:FormEvent){e.preventDefault();setBusy(true);setError('');setNotice('');
  try{const response=await fetch('/api/admin/products',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,slug,brand:brand||null,description:description||null,categoryId,baseUnit:unit,hsnCode:hsn||null,specificationJson:null})});const data=await response.json();if(!response.ok)throw new Error(response.status===403?'Administrator access is required.':data.message||data.error||'Unable to create product.');setNotice(`Product “${data.name}” was added to the catalog.`);setName('');setSlug('');setBrand('');setDescription('');setCategoryId('');setUnit('');setHsn('');}
  catch(e){setError(e instanceof Error?e.message:'Unable to create product.');}finally{setBusy(false);}
 }
 return <section className="mt-10 rounded-2xl border border-stone-200 bg-white p-6"><h2 className="text-xl font-black">Product master</h2><p className="mt-1 text-sm text-stone-500">Add canonical products to the shared catalog. Suppliers can publish offers against these products after verification.</p>
 <form onSubmit={submit} className="mt-5 grid gap-3 sm:grid-cols-2">
  <label className="block sm:col-span-2"><span className="mb-1 block text-sm font-semibold">Product name</span><input required maxLength={200} value={name} onChange={e=>updateName(e.target.value)} className={field}/></label>
  <label className="block"><span className="mb-1 block text-sm font-semibold">URL slug</span><input required maxLength={220} pattern="[a-z0-9]+(-[a-z0-9]+)*" value={slug} onChange={e=>setSlug(e.target.value)} className={field}/></label>
  <label className="block"><span className="mb-1 block text-sm font-semibold">Brand (optional)</span><input maxLength={100} value={brand} onChange={e=>setBrand(e.target.value)} className={field}/></label>
  <label className="block"><span className="mb-1 block text-sm font-semibold">Category</span><select required value={categoryId} onChange={e=>setCategoryId(e.target.value)} className={field}><option value="">Select category</option>{categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
  <label className="block"><span className="mb-1 block text-sm font-semibold">Base selling unit</span><input required maxLength={30} value={unit} onChange={e=>setUnit(e.target.value)} placeholder="e.g. 50 kg bag, kg, piece" className={field}/></label>
  <label className="block"><span className="mb-1 block text-sm font-semibold">HSN code (optional)</span><input maxLength={20} value={hsn} onChange={e=>setHsn(e.target.value)} className={field}/></label>
  <label className="block sm:col-span-2"><span className="mb-1 block text-sm font-semibold">Description (optional)</span><textarea maxLength={2000} rows={3} value={description} onChange={e=>setDescription(e.target.value)} className={field}/></label>
  {error&&<p role="alert" className="text-sm text-red-700 sm:col-span-2">{error}</p>}{notice&&<p role="status" className="text-sm text-emerald-800 sm:col-span-2">{notice}</p>}
  <button disabled={busy||categories.length===0} className="rounded-xl bg-emerald-800 p-3 font-bold text-white disabled:opacity-50 sm:col-span-2">{busy?'Saving…':'Add product to catalog'}</button>
 </form></section>;
}
