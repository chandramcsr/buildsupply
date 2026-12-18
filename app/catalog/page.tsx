import Link from 'next/link';
import CatalogClient from './catalog-client';
export const metadata = { title: 'Construction Materials Catalog | BuildSupply', description: 'Browse construction materials and request wholesale pricing from suppliers in India.' };
export default function CatalogPage() { return <main className="mx-auto min-h-screen max-w-6xl px-5 py-10"><Link href="/" className="font-bold text-emerald-800">← BuildSupply</Link><h1 className="mt-8 text-4xl font-black">Construction materials</h1><p className="mt-3 max-w-2xl text-stone-600">Browse published products and supplier offers. Bulk quantities and delivery pricing can be confirmed for your location.</p><CatalogClient/></main> }
