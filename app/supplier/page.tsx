import Link from 'next/link';
import SupplierForm from './supplier-form';
export default function SupplierPage(){return <main className="mx-auto max-w-3xl px-5 py-16"><Link href="/" className="font-bold text-emerald-800">← BuildSupply</Link><h1 className="mt-10 text-3xl font-black">Supplier onboarding</h1><p className="mt-3 text-stone-600">Tell us about your business. Your profile will be reviewed before you can publish offers.</p><SupplierForm/></main>}
