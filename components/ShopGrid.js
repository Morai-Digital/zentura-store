'use client';
import { useState } from 'react';
import ProductCard from './ProductCard';
import { priceOf } from '@/lib/format';

export default function ShopGrid({ products }) {
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('new');
  const categories = [...new Set(products.map((p) => p.category).filter(Boolean))];
  let list = category ? products.filter((p) => p.category === category) : [...products];
  if (sort !== 'new') list.sort((a, b) => (priceOf(a).now - priceOf(b).now) * (sort === 'low' ? 1 : -1));

  return (
    <section className="collection page">
      <div className="section-head">
        <div><p className="eyebrow">{list.length} {list.length === 1 ? 'item' : 'items'}</p><h1>All items</h1></div>
        <div className="filters">
          <select aria-label="Category" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">All categories</option>
            {categories.map((c) => <option key={c}>{c}</option>)}
          </select>
          <select aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="new">Newest first</option>
            <option value="low">Price: low to high</option>
            <option value="high">Price: high to low</option>
          </select>
        </div>
      </div>
      {!list.length && <p>No items yet.</p>}
      <div className="grid">{list.map((p) => <ProductCard key={p.id} product={p} />)}</div>
    </section>
  );
}
