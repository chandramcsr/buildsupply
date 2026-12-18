import Link from 'next/link';
import ContactForm from './contact-form';
export const metadata = { title: 'Contact BuildSupply', description: 'Contact BuildSupply about construction materials, wholesale pricing and supplier partnerships in India.' };
export default function ContactPage() { return <main className="mx-auto min-h-screen max-w-2xl px-5 py-12"><Link href="/" className="font-bold text-emerald-800">← BuildSupply</Link><h1 className="mt-8 text-4xl font-black">Talk to our team</h1><p className="mt-3 text-stone-600">Tell us what materials you need, your project quantity and delivery location, or how you would like to become a supplier.</p><ContactForm/></main> }
