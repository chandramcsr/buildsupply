import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = {
  title: 'BuildSupply | Construction Materials, Bought Smarter',
  description: 'Discover construction materials with transparent bulk pricing for homeowners, contractors and builders.',
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  openGraph: { title: 'BuildSupply', description: 'Construction materials, bought smarter.', type: 'website' }
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en-IN"><body>{children}</body></html>;
}
