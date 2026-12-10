'use client';
import { useEffect, useRef, useState } from 'react';
import Price from './Price';
import { useCart } from './Cart';
import { money, priceOf } from '@/lib/format';

export default function ProductView({ product }) {
  const { add, settings } = useCart();
  const [colorName, setColor] = useState(product.colors[0].name);
  const [size, setSize] = useState('');
  const [qty, setQty] = useState(1);
  const [index, setIndex] = useState(0);
  const [error, setError] = useState('');
  const chartRef = useRef(null);
  const color = product.colors.find((c) => c.name === colorName) || product.colors[0];
  const images = color.images;
  const { sizeChart } = product;
  const unit = priceOf(product, color.name).now;
  const itemsTotal = unit * qty;

  useEffect(() => setIndex(0), [colorName]);
  const step = (d) => setIndex((i) => (i + d + images.length) % images.length);

  const addToBag = () => {
    if (!size) return setError('Please select a size.');
    setError('');
    add({ id: product.id, slug: product.slug, name: product.name, color: color.name, size, qty, image: images[0], price: priceOf(product, color.name).now });
  };

  return (
    <div className="product">
      <div className="gallery">
        <div className="main-image">
          <img src={images[index] || images[0]} alt={`${product.name} in ${color.name}`} />
          {images.length > 1 && (
            <>
              <button className="prev" onClick={() => step(-1)} aria-label="Previous image">‹</button>
              <button className="next" onClick={() => step(1)} aria-label="Next image">›</button>
            </>
          )}
        </div>
        <div className="thumbs">
          {images.map((src, i) => (
            <button key={src + i} className={i === index ? 'on' : ''} onClick={() => setIndex(i)} aria-label={`Image ${i + 1}`}>
              <img src={src} alt="" />
            </button>
          ))}
        </div>
      </div>

      <div className="info">
        {product.category && <p className="eyebrow">{product.category}</p>}
        <h1>{product.name}</h1>
        <Price product={product} color={color.name} />

        <div className="selects">
          <label>Colour
            <span className="with-dot">
              <i style={{ background: color.hex }} />
              <select value={color.name} onChange={(e) => setColor(e.target.value)}>
                {product.colors.map((c) => <option key={c.name}>{c.name}</option>)}
              </select>
            </span>
          </label>
          <label>Size
            <select value={size} onChange={(e) => { setSize(e.target.value); setError(''); }}>
              <option value="">Select size</option>
              {product.sizes.map((z) => <option key={z}>{z}</option>)}
            </select>
          </label>
          <label>Quantity
            <select value={qty} onChange={(e) => setQty(Number(e.target.value))}>
              {Array.from({ length: 10 }, (_, i) => <option key={i + 1}>{i + 1}</option>)}
            </select>
          </label>
        </div>

        <div className="totals" aria-live="polite">
          <p><span>{qty} × {money(unit)}</span><span>{money(itemsTotal)}</span></p>
          <p><span>Delivery (flat, per order)</span><span>{money(settings.deliveryFee)}</span></p>
          <p className="grand"><span>Total</span><span>{money(itemsTotal + settings.deliveryFee)}</span></p>
        </div>

        {sizeChart.rows.length > 0 && <button className="btn" onClick={() => chartRef.current.showModal()}>Size chart</button>}
        <button className="btn solid" onClick={addToBag}>Add to bag</button>
        <p className="error" role="alert">{error}</p>

        {product.description && (<><h2>Description</h2><p className="description">{product.description}</p></>)}
        {product.material && (<><h2>Material</h2><p>{product.material}</p></>)}
      </div>

      <dialog ref={chartRef} className="chart" onClick={(e) => e.target === chartRef.current && chartRef.current.close()}>
        <div>
          <button className="x" onClick={() => chartRef.current.close()} aria-label="Close">×</button>
          <h2>Size chart</h2>
          <table>
            <thead><tr>{sizeChart.columns.map((c) => <th key={c}>{c}</th>)}</tr></thead>
            <tbody>{sizeChart.rows.map((r, i) => <tr key={i}>{r.map((v, j) => <td key={j}>{v}</td>)}</tr>)}</tbody>
          </table>
          {sizeChart.note && <p>{sizeChart.note}</p>}
        </div>
      </dialog>
    </div>
  );
}
