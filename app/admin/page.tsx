import AdminSupplierReview from './supplier-review';

export default function AdminPage(){
  return <main className="mx-auto min-h-screen max-w-5xl px-5 py-10">
    <div className="flex flex-wrap items-center justify-between gap-3"><a href="/" className="text-xl font-black">Build<span className="text-emerald-700">Supply</span></a><a href="/login" className="text-sm font-bold text-emerald-800">Sign in</a></div>
    <p className="mt-12 text-xs font-bold uppercase tracking-widest text-emerald-800">Administration</p>
    <h1 className="mt-2 text-3xl font-black">Supplier verification</h1>
    <p className="mt-3 max-w-2xl text-stone-600">Review supplier applications and verify businesses before they can publish product offers. This page requires an administrator account.</p>
    <AdminSupplierReview/>
  </main>;
}
