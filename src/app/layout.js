import '@/styles/globals.css';
import Shell from '@/components/ui/Shell';
import Contact from '@/components/sections/Contact';
import { SITE } from '@/lib/content';

export const metadata = {
  title: SITE.title,
  description: SITE.description,
  icons: {
    icon: '/10pixels Favicon.png',
    shortcut: '/10pixels Favicon.png',
    apple: '/10pixels Favicon.png',
  },
  // Temporary indexing restriction — set index/follow to true when launching SEO.
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};
export const viewport = { themeColor: '#0c0b0a', width: 'device-width', initialScale: 1 };

// runs before paint so the saved theme never flashes
const themeBoot = `try{var t=localStorage.getItem('tp-theme')||'dark';var d=t==='system'?(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'):t;document.documentElement.dataset.theme=d}catch(e){document.documentElement.dataset.theme='dark'}`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-loading="1" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBoot }} />
      </head>
      <body>
        <Shell>
          <main>{children}</main>
          <Contact />
        </Shell>
      </body>
    </html>
  );
}
