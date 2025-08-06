// app/layout.tsx
import './globals.css';
import { CartProvider } from './context/cartcontext';
import LayoutWrapper from './components/layoutWraper';
import { ReactNode } from 'react';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css'

export const metadata = {
  title: 'Your Site',
  description: 'Your Description',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <CartProvider>
          <LayoutWrapper>{children}</LayoutWrapper>
          <ToastContainer /> 
        </CartProvider>
      </body>
    </html>
  );
}
