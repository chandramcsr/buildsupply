import Link from 'next/link';
import SignupForm from './signup-form';
export default function SignupPage(){return <main className="mx-auto min-h-screen max-w-md px-5 py-12"><Link href="/" className="font-bold text-emerald-800">← BuildSupply</Link><h1 className="mt-10 text-3xl font-black">Create your account</h1><p className="mt-2 text-stone-600">Join as a homeowner, contractor or supplier.</p><SignupForm/><p className="mt-5 text-sm text-stone-600">Already registered? <Link className="font-bold text-emerald-800" href="/login">Sign in</Link></p></main>}
