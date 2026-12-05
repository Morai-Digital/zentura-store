'use client';
import { useRef, useState } from 'react';
import { call, uploadImage } from './api';

const emptyColor = () => ({ name: '', hex: '#111111', images: [], price: '', salePrice: '' });
const percent = (price, sale) => (Number(sale) > 0 && Number(sale) < Number(price) ? Math.max(1, Math.round((1 - sale / price) * 100)) : 0);

export default function ProductForm({ product, onSaved, onCancel }) {
  const nextKey = useRef(0);
  const withKey = (c) => ({ ...c, price: c.price ?? '', salePrice: c.salePrice ?? '', key: nextKey.current++ });
  const [form, setForm] = useState(() => ({
    name: product?.name || '',
    category: product?.category || '',
    price: product?.price ?? '',
    salePrice: product?.salePrice ?? '',
    description: product?.description || '',
    material: product?.material || '',
    sizes: product?.sizes.join(', ') || 'M, L, XL, 2XL',
    featured: product?.featured ?? true,
    columns: product?.sizeChart.columns.join(', ') ?? 'Size, Waist (in), Length (in)',
    rows: product?.sizeChart.rows.map((r) => r.join(', ')).join('\n') || '',
    note: product?.sizeChart.note || '',
  }));
  const [colors, setColors] = useState(() => (product?.colors || [emptyColor()]).map(withKey));
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');

  const field = (name) => ({ value: form[name], onChange: (e) => setForm({ ...form, [name]: e.target.value }) });
  const setColor = (key, change) => setColors((list) => list.map((c) => (c.key === key ? { ...c, ...(typeof change === 'function' ? change(c) : change) } : c)));

  const addImages = async (key, input) => {
    const files = [...input.files];
    input.value = '';
    setError('');
    try {
      for (const [i, file] of files.entries()) {
        setBusy(`Uploading image ${i + 1} of ${files.length}…`);
        const url = await uploadImage(file);
        setColor(key, (c) => ({ images: [...c.images, url] }));
      }
    } catch (e) { setError(e.message); }
    setBusy('');
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy('Saving…');
    const split = (v) => v.split(',').map((s) => s.trim());
    const body = {
      ...form,
      sizes: split(form.sizes),
      colors: colors.map(({ key, ...c }) => c),
      sizeChart: { columns: split(form.columns), rows: form.rows.split('\n').filter((l) => l.trim()).map(split), note: form.note },
    };
    try {
      await call(product ? `/api/admin/products/${product.id}` : '/api/admin/products', product ? 'PUT' : 'POST', body);
      await onSaved(`${product ? 'Updated' : 'Added'} ${form.name}.`);
    } catch (err) {
      setError(err.message);
      setBusy('');
    }
  };

  const off = percent(form.price, form.salePrice);

  return (
    <form onSubmit={submit}>
      <div className="toolbar"><h1>{product ? 'Edit item' : 'Add item'}</h1></div>

      <div className="panel cols">
        <label>Item name<input required {...field('name')} /></label>
        <label>Category<input placeholder="e.g. Sweatpants" {...field('category')} /></label>
        <label>Original price (LKR)<input required type="number" min="1" {...field('price')} /></label>
        <label>Discounted price (LKR, optional){off > 0 && <em> -{off}%</em>}<input type="number" min="1" {...field('salePrice')} /></label>
        <label className="wide">Description (about 4 lines)<textarea rows="4" {...field('description')} /></label>
        <label className="wide">Material<input placeholder="e.g. fabric type and weight" {...field('material')} /></label>
        <label className="wide">Sizes (comma separated)<input required {...field('sizes')} /></label>
        <label className="check wide"><input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} />Show on the home page</label>
      </div>

      <h2>Colours and images</h2>
      {colors.map((c) => (
        <div className="panel cols" key={c.key}>
          <label>Colour name<input required value={c.name} onChange={(e) => setColor(c.key, { name: e.target.value })} /></label>
          <label>Swatch<input type="color" value={c.hex} onChange={(e) => setColor(c.key, { hex: e.target.value })} /></label>
          <label>Different price for this colour (optional)<input type="number" min="1" value={c.price} onChange={(e) => setColor(c.key, { price: e.target.value })} /></label>
          <label>Its discounted price (optional)<input type="number" min="1" value={c.salePrice} onChange={(e) => setColor(c.key, { salePrice: e.target.value })} /></label>
          <div className="wide images">
            {c.images.map((src, i) => (
              <figure key={src + i}>
                <img src={src} alt="" />
                {i === 0 ? <figcaption>Main</figcaption> : <button type="button" onClick={() => setColor(c.key, (x) => ({ images: [src, ...x.images.filter((s) => s !== src)] }))}>Make main</button>}
                <button type="button" onClick={() => setColor(c.key, (x) => ({ images: x.images.filter((_, j) => j !== i) }))}>Remove</button>
              </figure>
            ))}
            <label className="upload">+ Add images<input type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={Boolean(busy)} onChange={(e) => addImages(c.key, e.target)} /></label>
          </div>
          {colors.length > 1 && <button type="button" className="a-btn danger" onClick={() => setColors(colors.filter((x) => x.key !== c.key))}>Remove colour</button>}
        </div>
      ))}
      <button type="button" className="a-btn" onClick={() => setColors([...colors, withKey(emptyColor())])}>+ Add colour</button>

      <h2>Size chart</h2>
      <div className="panel cols">
        <label className="wide">Column headings (comma separated)<input {...field('columns')} /></label>
        <label className="wide">Rows (one size per line, values separated by commas)<textarea rows="5" placeholder="M, 26–28, 38" {...field('rows')} /></label>
        <label className="wide">Note<input {...field('note')} /></label>
      </div>

      {error && <p className="error" role="alert">{error}</p>}
      <div className="toolbar">
        <button className="a-btn primary" disabled={Boolean(busy)}>{busy || 'Save item'}</button>
        <button type="button" className="a-btn" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
