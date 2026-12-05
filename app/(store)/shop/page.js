import ShopGrid from '@/components/ShopGrid';
import { getProducts } from '@/lib/store';

export const metadata = { title: 'Shop' };

export default async function Shop() {
  return <ShopGrid products={await getProducts()} />;
}
