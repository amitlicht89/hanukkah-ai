import { Heebo } from 'next/font/google';
import './globals.css';

const heebo = Heebo({
  subsets: ['hebrew', 'latin'],
  weight: ['400', '500', '700', '900'],
});

export const metadata = {
  title: 'חנוכה משפחתי AI | חדר בריחה ודפי עבודה אישיים',
  description: 'צרו חדר בריחה ודפי עבודה מותאמים אישית לחנוכה עם שמות וגילאי בני הבית',
};

export default function RootLayout({ children }) {
  return (
    <html lang="he" dir="rtl">
      <body className={`${heebo.className} bg-slate-50 text-slate-900 antialiased`}>
        {children}
      </body>
    </html>
  );
}