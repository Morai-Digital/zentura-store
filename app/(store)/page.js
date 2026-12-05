import Link from 'next/link';
import ProductCard from '@/components/ProductCard';
import { getProducts, getSettings } from '@/lib/store';
import { coverOf } from '@/lib/format';

export default async function Home() {
  const [products, s] = await Promise.all([getProducts(), getSettings()]);
  const featured = products.filter((p) => p.featured);
  const showcase = (featured.length ? featured : products).slice(0, 8);

  return (
    <>
      <section className="hero">
        <img className="hero-bg" src={s.heroImage} alt="" />
        <div className="hero-copy">
          <p className="mono">[ {s.heroEyebrow} ]</p>
          <h1>{s.heroTitle}</h1>
          <p className="hero-text">{s.heroText}</p>
          <Link href="/shop" className="cta"><span className="octagon">↗</span> Shop the collection</Link>
        </div>
        <div className="hero-thumbs">
          {showcase.slice(0, 2).map((p) => (
            <Link key={p.id} href={`/product/${p.slug}`} aria-label={p.name}><img src={coverOf(p)} alt="" /></Link>
          ))}
        </div>
      </section>

      <section className="collection">
        <div className="section-head">
          <h2>New collection</h2>
          <p className="mono">{[...new Set(products.map((p) => p.category).filter(Boolean))].slice(0, 4).map((c) => <span key={c}>[ {c} ]</span>)}</p>
          <Link href="/shop" className="pill">View all items</Link>
        </div>
        {!products.length && <p>New pieces are on the way.</p>}
        <div className="grid showcase">
          {products.length > 0 && (
            <Link href="/shop" className="feature">
              <img src={s.storyImage} alt="Zentura" />
              <div>
                <h3>Explore all items</h3>
                <p className="mono">Shop the full collection →</p>
              </div>
            </Link>
          )}
          {showcase.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      <section className="manifesto">
        <img src="/img/mark-white.png" alt="" />
        <h2>Cut for movement<br />Made in small batches<br />Wear your story</h2>
        <p className="mono">Island-wide delivery · {s.deliveryTime}</p>
      </section>
    </>
  );
}
