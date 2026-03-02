// app/components/layoutWraper.tsx
'use client';

import { usePathname } from 'next/navigation';
import Navbar from './NavBar';
import Footer from './Footer';   // ✅ add this

export default function LayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const showNavbar =
    pathname === '/' ||
    pathname.startsWith('/product') ||
    pathname.startsWith('/category') ||
    pathname.startsWith('/cart') ||
    pathname.startsWith('/user') ||
    pathname.startsWith('/checkOut');

  // ✅ You can reuse same condition for footer
  const showFooter = showNavbar;

  return (
    <>
      {showNavbar && <Navbar />}

      <main className="min-h-screen flex flex-col">
        {children}
      </main>

      {showFooter && <Footer />}   {/* ✅ footer added here */}
    </>
  );
}