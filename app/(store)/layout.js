import { CartProvider } from '@/components/Cart';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { getSettings } from '@/lib/store';

export default async function StoreLayout({ children }) {
  const settings = await getSettings();
  return (
    <CartProvider settings={settings}>
      <Header />
      <main>{children}</main>
      <Footer settings={settings} />
    </CartProvider>
  );
}
