import Link from 'next/link';
import AdminSupplierReview from './supplier-review';
import AdminProductManagement from './product-management';

export default function AdminPage(){
  return <main className="mx-auto min-h-screen max-w-5xl px-5 py-10">
    <div className="flex flex-wrap items-center justify-between gap-3"><Link href="/" className="text-xl font-black">Build<span className="text-emerald-700">Supply</span></Link><Link href="/login" className="text-sm font-bold text-emerald-800">Sign in</Link></div>
    <p className="mt-12 text-xs font-bold uppercase tracking-widest text-emerald-800">Administration</p>
    <h1 className="mt-2 text-3xl font-black">Admin workspace</h1>
    <p className="mt-3 max-w-2xl text-stone-600">Review supplier applications and manage the canonical product catalog. These operations require an administrator account.</p>
    <AdminSupplierReview/>
    <AdminProductManagement/>
  </main>;
}
