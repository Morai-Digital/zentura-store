import { money, priceOf } from '@/lib/format';

export default function Price({ product, color }) {
  const p = priceOf(product, color);
  return (
    <span className="price">
      {p.percent > 0 && <s>{money(p.original)}</s>}
      <b>{money(p.now)}</b>
      {p.percent > 0 && <em>-{p.percent}%</em>}
    </span>
  );
}
