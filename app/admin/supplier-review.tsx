'use client';
import { useCallback, useEffect, useState } from 'react';

type Supplier = { id: string; businessName: string; gstin: string | null; phone: string | null; city: string; state: string; status: string };

export default function AdminSupplierReview() {
  const [suppliers,setSuppliers]=useState<Supplier[]>([]);
  const [loading,setLoading]=useState(true);
  const [busyId,setBusyId]=useState('');
  const [error,setError]=useState('');
  const [notice,setNotice]=useState('');

  const load=useCallback(async()=>{
    setLoading(true);setError('');
    try{
      const response=await fetch('/api/admin/suppliers',{cache:'no-store'});
      const data=await response.json();
      if(!response.ok)throw new Error(response.status===403?'This account does not have administrator access.':data.error||data.message||'Unable to load supplier applications.');
      setSuppliers(Array.isArray(data)?data:[]);
    }catch(e){setError(e instanceof Error?e.message:'Unable to load supplier applications.');}
    finally{setLoading(false);}
  },[]);
  useEffect(()=>{void load();},[load]);

  async function update(id:string,status:'VERIFIED'|'REJECTED'){
    setBusyId(id);setError('');setNotice('');
    try{
      const response=await fetch(`/api/admin/suppliers/${id}/status`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({status})});
      const data=await response.json();
      if(!response.ok)throw new Error(data.error||data.message||'Unable to update supplier status.');
      setSuppliers(current=>current.filter(s=>s.id!==id));
      setNotice(`${data.businessName||'Supplier'} was ${status==='VERIFIED'?'approved':'rejected'}.`);
    }catch(e){setError(e instanceof Error?e.message:'Unable to update supplier status.');}
    finally{setBusyId('');}
  }

  return <div className="mt-8">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm text-stone-500">Review business details before enabling offer publishing.</p></div><button onClick={()=>void load()} className="rounded-xl border border-stone-300 px-4 py-2 text-sm font-bold">Refresh list</button></div>
    {error&&<p role="alert" className="mt-4 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}
    {notice&&<p role="status" className="mt-4 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">{notice}</p>}
    {loading?<p role="status" className="mt-6 text-sm text-stone-500">Loading supplier applications…</p>:suppliers.length===0?<div className="mt-6 rounded-2xl border border-dashed border-stone-300 p-8 text-center"><h2 className="font-bold">No pending applications</h2><p className="mt-2 text-sm text-stone-500">New supplier applications will appear here.</p></div>:<div className="mt-6 space-y-4">{suppliers.map(s=><article key={s.id} className="rounded-2xl border border-stone-200 bg-white p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-lg font-extrabold">{s.businessName}</h2><p className="mt-1 text-sm text-stone-500">{s.city}, {s.state}</p></div><span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">{s.status}</span></div><div className="mt-4 grid gap-2 text-sm text-stone-600 sm:grid-cols-2"><p>GSTIN: <strong>{s.gstin||'Not provided'}</strong></p><p>Phone: <strong>{s.phone||'Not provided'}</strong></p><p className="break-all sm:col-span-2">Supplier ID: {s.id}</p></div><div className="mt-5 flex flex-wrap gap-2"><button disabled={!!busyId} onClick={()=>void update(s.id,'VERIFIED')} className="rounded-xl bg-emerald-800 px-4 py-2 text-sm font-bold text-white disabled:opacity-50">{busyId===s.id?'Updating…':'Approve supplier'}</button><button disabled={!!busyId} onClick={()=>void update(s.id,'REJECTED')} className="rounded-xl border border-red-300 px-4 py-2 text-sm font-bold text-red-700 disabled:opacity-50">Reject</button></div></article>)}</div>}
  </div>;
}
