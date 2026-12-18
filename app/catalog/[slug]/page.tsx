import Link from 'next/link';
import ProductDetail from './product-detail';

export const dynamic = 'force-dynamic';

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <main className="mx-auto min-h-screen max-w-6xl px-5 py-10">
    <Link href="/" className="font-bold text-emerald-800">← BuildSupply</Link>
    <ProductDetail slug={slug} />
  </main>;
}
