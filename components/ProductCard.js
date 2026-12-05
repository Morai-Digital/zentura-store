import Link from 'next/link';
import Price from './Price';
import { coverOf, priceOf } from '@/lib/format';

export default function ProductCard({ product }) {
  const { percent } = priceOf(product);
  return (
    <Link href={`/product/${product.slug}`} className="card">
      <div className="card-media">
        <img src={coverOf(product)} alt={product.name} loading="lazy" />
        {percent > 0 && <span className="badge">-{percent}%</span>}
      </div>
      <h3>{product.name}</h3>
      <p className="dots">
        {product.colors.map((c) => <i key={c.name} style={{ background: c.hex }} title={c.name} />)}
        <span>{product.colors.map((c) => c.name).join(' / ')}</span>
      </p>
      <Price product={product} />
    </Link>
  );
}
