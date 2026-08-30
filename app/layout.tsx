import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'ReturnFlow | AI Returns & Refund Agent for Indian D2C',
  description: 'Autonomous AI Returns Agent sitting between Shopify/WooCommerce, Shiprocket, and payment gateways with a defensible policy-reasoning layer.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased selection:bg-blue-600 selection:text-white">
        {children}
      </body>
    </html>
  );
}
