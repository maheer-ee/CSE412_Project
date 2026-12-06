import { Geist, Geist_Mono, Tektur } from 'next/font/google';
import { AccountProvider } from '@/components/account-provider';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

const tektur = Tektur({
  variable: '--font-tektur',
  subsets: ['latin'],
});

export const metadata = {
  title: 'GameHub',
  description: 'A video game marketplace and personal library.',
};

export default function RootLayout({ children }) {
  return (
    <html
      lang='en'
      className={`${geistSans.variable} ${geistMono.variable} ${tektur.variable} h-full antialiased`}>
      <body className='min-h-full flex flex-col'>
        <AccountProvider>{children}</AccountProvider>
      </body>
    </html>
  );
}
