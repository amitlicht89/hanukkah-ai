import type { Metadata } from 'next';
import { Heebo } from 'next/font/google';
import './globals.css';

const heebo = Heebo({
  subsets: ['hebrew', 'latin'],
  weight: ['400', '500', '700', '900'],
});

export const metadata: Metadata = {
  metadataBase: new URL('https://hanukkah-ai.vercel.app'),
  title: 'חנוכה משפחתי AI | חדר בריחה ודפי עבודה אישיים',
  description:
    'הזינו את שמות וגילאי בני הבית וקבלו תוך שניות חוברת פעילות, חידות ודפי עבודה לחנוכה בעברית או באנגלית – מוכנה להדפסה מידית.',
  openGraph: {
    title: 'חנוכה משפחתי AI 🕎 חדר בריחה ודפי עבודה בכיכוב בני הבית',
    description:
      'הזינו את שמות וגילאי המשפחה וקבלו תוך שניות פעילות חנוכה מותאמת לכל גיל (אפס הכנה מראש) – מוכנה להדפסה!',
    url: 'https://hanukkah-ai.vercel.app',
    siteName: 'חנוכה משפחתי AI',
    locale: 'he_IL',
    type: 'website',
    images: [
      {
        url: 'https://hanukkah-ai.vercel.app/images/og-maccabees.jpg',
        width: 800,
        height: 450,
        alt: 'חדר בריחה ודפי עבודה לחנוכה בכיכוב בני הבית',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'חנוכה משפחתי AI 🕎 חדר בריחה ודפי עבודה בכיכוב בני הבית',
    description:
      'הזינו את שמות וגילאי המשפחה וקבלו תוך שניות פעילות חנוכה מותאמת לכל גיל!',
    images: ['https://hanukkah-ai.vercel.app/images/og-maccabees.jpg'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="he" dir="rtl">
      <body className={`${heebo.className} bg-[#070b1e] text-white antialiased`}>
        {children}
      </body>
    </html>
  );
}
