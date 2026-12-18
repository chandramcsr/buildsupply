import Link from 'next/link';
import LoginForm from './login-form';
export default function LoginPage(){return <main className="mx-auto min-h-screen max-w-md px-5 py-12"><Link href="/" className="font-bold text-emerald-800">← BuildSupply</Link><h1 className="mt-10 text-3xl font-black">Welcome back</h1><p className="mt-2 text-stone-600">Customer, contractor and supplier sign-in.</p><LoginForm/><p className="mt-5 text-sm text-stone-600">New here? <Link className="font-bold text-emerald-800" href="/signup">Create an account</Link></p></main>}
