import Link from 'next/link';
import ProductCard from '@/components/ProductCard';
import { Arrow, Spark } from '@/components/Icons';
import { getProducts, getSettings } from '@/lib/store';

export default async function Home() {
  const [products, s] = await Promise.all([getProducts(), getSettings()]);
  const featured = products.filter((p) => p.featured);
  const showcase = (featured.length ? featured : products).slice(0, 7);

  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">{s.heroEyebrow}</p>
          <h1>{s.heroTitle}</h1>
          <p className="hero-text">{s.heroText}</p>
          <Link href="/shop" className="btn-dark">Shop the collection <Arrow /></Link>
        </div>
        <div className="hero-art">
          <img src={s.heroImage} alt="" />
          <div className="float-card"><Spark /><span>Modern look.<br />Everyday comfort.</span></div>
        </div>
      </section>

      <section className="collection">
        <div className="section-head">
          <div>
            <p className="eyebrow">New arrivals</p>
            <h2>New Collection</h2>
          </div>
          <Link href="/shop" className="btn-line">View all items <Arrow /></Link>
        </div>
        {!products.length && <p>New pieces are on the way.</p>}
        <div className="grid showcase">
          {products.length > 0 && (
            <Link href="/shop" className="explore">
              <img src={s.storyImage} alt="" />
              <div>
                <h3>Explore all items</h3>
                <p>Shop the full collection</p>
              </div>
              <span className="circle"><Arrow /></span>
            </Link>
          )}
          {showcase.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      <section className="banner">
        <div>
          <p className="eyebrow">Movement ready</p>
          <h2>Cut for Movement<br />Made in Small Batches</h2>
          <p>Wear your story. Support local.</p>
          <Link href="/shop" className="btn-dark">Shop now <Arrow /></Link>
        </div>
        <img src="/img/black.jpg" alt="" />
      </section>
    </>
  );
}
