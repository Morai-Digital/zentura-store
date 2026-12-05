import Link from 'next/link';
import { notFound } from 'next/navigation';
import ProductView from '@/components/ProductView';
import ProductCard from '@/components/ProductCard';
import { getProduct, getProducts } from '@/lib/store';

export async function generateMetadata({ params }) {
  const product = await getProduct((await params).slug);
  return { title: product?.name || 'Not found' };
}

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const products = await getProducts();
  const product = products.find((p) => p.slug === slug);
  if (!product) notFound();
  const others = products.filter((p) => p.id !== product.id).slice(0, 4);
  return (
    <section className="collection page">
      <p className="mono crumbs"><Link href="/shop">← All items</Link></p>
      <ProductView key={product.id} product={product} />
      {others.length > 0 && (
        <>
          <div className="section-head"><h2>You may also like</h2></div>
          <div className="grid">{others.map((p) => <ProductCard key={p.id} product={p} />)}</div>
        </>
      )}
    </section>
  );
}
