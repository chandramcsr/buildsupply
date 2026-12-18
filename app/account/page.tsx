import Link from 'next/link';
import AccountDashboard from './account-dashboard';
export default function AccountPage(){return <main className="mx-auto min-h-screen max-w-3xl px-5 py-10"><Link href="/" className="text-xl font-black">Build<span className="text-emerald-700">Supply</span></Link><p className="mt-12 text-xs font-bold uppercase tracking-widest text-emerald-800">My BuildSupply</p><h1 className="mt-2 text-3xl font-black">Your account</h1><AccountDashboard/></main>}
