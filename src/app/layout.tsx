import type { Metadata } from 'next';
import './globals.css';
import { AppProvider } from '@/context/AppContext';

export const metadata: Metadata = {
  title: 'نظام إدارة المهام والموارد البشرية الوزاري - وزارة التخطيط والتنمية البشرية',
  description: 'منصة حكومية متكاملة لإدارة المهام وتتبع الحضور وتطوير الكفاءات البشرية',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" className="h-full">
      <body className="h-full bg-gov-bg text-gov-text-primary antialiased">
        <AppProvider>
          {children}
        </AppProvider>
      </body>
    </html>
  );
}
