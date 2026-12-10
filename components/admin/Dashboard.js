'use client';
import { useState } from 'react';
import ProductForm from './ProductForm';
import SettingsForm from './SettingsForm';
import { call } from './api';
import { coverOf, money, priceOf } from '@/lib/format';

export default function Dashboard({ initialProducts, initialSettings }) {
  const [products, setProducts] = useState(initialProducts);
  const [settings, setSettings] = useState(initialSettings);
  const [tab, setTab] = useState('items');
  const [editing, setEditing] = useState(null); // null | 'new' | product
  const [search, setSearch] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const refresh = async () => setProducts((await call('/api/admin/products', 'GET')).products);

  const saved = async (message) => {
    setEditing(null);
    setNotice(message);
    await refresh().catch((e) => setError(e.message));
  };

  const remove = async (p) => {
    if (!window.confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    setError(''); setNotice('');
    try {
      await call(`/api/admin/products/${p.id}`, 'DELETE');
      await saved(`Deleted ${p.name}.`);
    } catch (e) { setError(e.message); }
  };

  const logout = async () => {
    await call('/api/auth/logout', 'POST');
    window.location.assign('/admin/login');
  };

  const open = (next) => { setNotice(''); setError(''); setTab(next); setEditing(null); };
  const shown = products.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="admin">
      <header>
        <strong><img src="/img/mark-black.png" alt="" />Zentura Admin</strong>
        <button className={tab === 'items' ? 'on' : ''} onClick={() => open('items')}>Items</button>
        <button className={tab === 'settings' ? 'on' : ''} onClick={() => open('settings')}>Store settings</button>
        <a href="/" target="_blank">View store</a>
        <button onClick={logout}>Sign out</button>
      </header>
      <div className="wrap">
        {notice && <p className="notice" role="status">{notice}</p>}
        {error && <p className="error" role="alert">{error}</p>}

        {tab === 'settings' && <SettingsForm settings={settings} onSaved={setSettings} />}

        {tab === 'items' && editing && (
          <ProductForm product={editing === 'new' ? null : editing} onCancel={() => setEditing(null)} onSaved={saved} />
        )}

        {tab === 'items' && !editing && (
          <>
            <div className="toolbar">
              <h1>Items ({products.length})</h1>
              <input placeholder="Search by name" value={search} onChange={(e) => setSearch(e.target.value)} />
              <button className="a-btn primary" onClick={() => { setNotice(''); setError(''); setEditing('new'); }}>+ Add item</button>
            </div>
            <div className="panel rows">
              {!shown.length && <p>No items found.</p>}
              {shown.map((p) => {
                const price = priceOf(p);
                return (
                  <div className="row" key={p.id}>
                    <img src={coverOf(p)} alt="" />
                    <div>
                      <strong>{p.name}</strong>
                      <span>{p.colors.map((c) => c.name).join(', ')} · {p.sizes.join(', ')}</span>
                      <span>{money(price.now)}{price.percent ? ` (-${price.percent}% from ${money(price.original)})` : ''}{p.featured ? ' · On home page' : ''}</span>
                    </div>
                    <button className="a-btn" onClick={() => { setNotice(''); setError(''); setEditing(p); }}>Edit</button>
                    <button className="a-btn danger" onClick={() => remove(p)}>Delete</button>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
