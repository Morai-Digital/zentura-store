'use client';
import { createContext, useContext, useEffect, useState } from 'react';
import Link from 'next/link';
import { money, priceOf } from '@/lib/format';

const CartContext = createContext(null);
export const useCart = () => useContext(CartContext);
const KEY = 'zentura-bag';
const keyOf = (i) => `${i.id}|${i.color}|${i.size}`;

export function CartProvider({ settings, children }) {
  const [items, setItems] = useState([]);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [pay, setPay] = useState('transfer');

  useEffect(() => {
    try { setItems(JSON.parse(localStorage.getItem(KEY)) || []); } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) try { localStorage.setItem(KEY, JSON.stringify(items)); } catch {}
  }, [items, ready]);

  // Refresh prices and drop removed items whenever the bag is opened.
  useEffect(() => {
    if (!open) return;
    fetch('/api/products', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(({ products }) => setItems((list) => list.flatMap((item) => {
        const p = products.find((x) => x.id === item.id);
        const color = p?.colors.find((c) => c.name === item.color);
        if (!color || !p.sizes.includes(item.size)) return [];
        return [{ ...item, name: p.name, slug: p.slug, image: color.images[0], price: priceOf(p, color.name).now }];
      })))
      .catch(() => {});
  }, [open]);

  const add = (item) => {
    setItems((list) => {
      const found = list.find((i) => keyOf(i) === keyOf(item));
      if (!found) return [...list, item];
      return list.map((i) => (i === found ? { ...item, qty: Math.min(10, i.qty + item.qty) } : i));
    });
    setOpen(true);
  };
  const remove = (key) => setItems((list) => list.filter((i) => keyOf(i) !== key));

  const count = items.reduce((n, i) => n + i.qty, 0);
  const subtotal = items.reduce((n, i) => n + i.price * i.qty, 0);
  const delivery = items.length ? settings.deliveryFee : 0;
  const total = subtotal + delivery;
  const advance = pay === 'cod' ? Math.min(settings.codAdvance, total) : 0;

  const message = [
    "Hi Zentura! I'd like to order:", '',
    ...items.map((i, n) => `${n + 1}. ${i.name} — ${i.color}, Size ${i.size}, Qty ${i.qty} — ${money(i.price * i.qty)}`),
    '', `Subtotal: ${money(subtotal)}`, `Delivery: ${money(delivery)}`, `Total: ${money(total)}`,
    `Payment: ${pay === 'cod' ? `Cash on delivery — ${money(advance)} advance now, ${money(total - advance)} on delivery` : 'Online transfer / bank deposit'}`,
  ].join('\n');

  return (
    <CartContext.Provider value={{ add, count, setOpen, settings }}>
      {children}
      {open && (
        <div className="overlay" onClick={() => setOpen(false)}>
          <aside className="drawer" role="dialog" aria-label="Your bag" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-head">
              <h2>Your bag</h2>
              <button className="x" onClick={() => setOpen(false)} aria-label="Close">×</button>
            </div>
            <div className="drawer-items">
              {!items.length && <p className="empty">Your bag is empty. <Link href="/shop" onClick={() => setOpen(false)}>Browse the shop</Link></p>}
              {items.map((i) => (
                <div className="line" key={keyOf(i)}>
                  <img src={i.image} alt="" />
                  <div>
                    <strong>{i.name}</strong>
                    <span>{i.color} · {i.size} · Qty {i.qty}</span>
                    <span>{money(i.price * i.qty)}</span>
                    <button className="link" onClick={() => remove(keyOf(i))}>Remove</button>
                  </div>
                </div>
              ))}
            </div>
            {items.length > 0 && (
              <div className="drawer-foot">
                <label>Payment
                  <select value={pay} onChange={(e) => setPay(e.target.value)}>
                    <option value="transfer">Online transfer / bank deposit</option>
                    <option value="cod">Cash on delivery ({money(settings.codAdvance)} advance)</option>
                  </select>
                </label>
                <p className="sum"><span>Subtotal</span><span>{money(subtotal)}</span></p>
                <p className="sum"><span>Delivery</span><span>{money(delivery)}</span></p>
                <p className="sum total"><span>Total</span><span>{money(total)}</span></p>
                <a className="btn solid" target="_blank" rel="noopener noreferrer" href={`https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(message)}`}>Order via WhatsApp</a>
              </div>
            )}
          </aside>
        </div>
      )}
    </CartContext.Provider>
  );
}
