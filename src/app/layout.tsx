import type { Metadata } from 'next';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import './globals.css';
import BootstrapClient from '@/components/BootstrapClient';
import Providers from '@/components/Providers';

export const metadata: Metadata = {
  title: 'Ecowatshap — Vendez en ligne et encaissez sur WhatsApp',
  description:
    'Créez votre boutique mobile en 2 minutes et recevez vos commandes clients directement sur WhatsApp, sans site web complexe.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body className="d-flex flex-column min-vh-100">
        <BootstrapClient />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
