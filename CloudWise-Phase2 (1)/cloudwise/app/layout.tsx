import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'CloudWise | Cloud Service & Cost Advisor',
  description: 'Compare cloud service models, estimate monthly costs, and simulate elastic scaling.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
