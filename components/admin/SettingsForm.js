'use client';
import { useState } from 'react';
import { call, uploadImage } from './api';

const groups = {
  'Home banner': [['heroEyebrow', 'Small label'], ['heroTitle', 'Headline'], ['heroText', 'Description', 'area'], ['about', 'About the store (footer)', 'area']],
  'Contact details': [['whatsapp', 'WhatsApp number (with 94)'], ['phone', 'Phone shown to customers'], ['email', 'Email'], ['address', 'Address'], ['hours', 'Opening hours'], ['instagram', 'Instagram link'], ['facebook', 'Facebook link'], ['tiktok', 'TikTok link']],
  'Delivery and payment': [['deliveryFee', 'Delivery fee (LKR)', 'number'], ['deliveryTime', 'Delivery time'], ['codAdvance', 'COD advance (LKR)', 'number']],
};

export default function SettingsForm({ settings, onSaved }) {
  const [form, setForm] = useState(settings);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState({});

  const run = async (task) => {
    setBusy(true);
    setMessage({});
    try { await task(); } catch (e) { setMessage({ error: e.message }); }
    setBusy(false);
  };
  const submit = (e) => {
    e.preventDefault();
    run(async () => {
      const { settings: next } = await call('/api/admin/settings', 'PUT', form);
      setForm(next);
      onSaved(next);
      setMessage({ ok: 'Settings saved.' });
    });
  };
  const replace = (key, input) => {
    const file = input.files[0];
    input.value = '';
    if (file) run(async () => {
      const url = await uploadImage(file);
      setForm((f) => ({ ...f, [key]: url }));
      setMessage({ ok: 'Image uploaded. Press Save settings to publish it.' });
    });
  };

  return (
    <form onSubmit={submit}>
      {Object.entries(groups).map(([title, fields]) => (
        <div key={title}>
          <h2>{title}</h2>
          <div className="panel cols">
            {fields.map(([key, label, type]) => (
              <label key={key} className={type === 'area' ? 'wide' : ''}>{label}
                {type === 'area'
                  ? <textarea rows="3" value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
                  : <input type={type || 'text'} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />}
              </label>
            ))}
          </div>
        </div>
      ))}
      <h2>Banner images</h2>
      <div className="panel images">
        {[['heroImage', 'Main banner'], ['storyImage', 'Collection tile']].map(([key, label]) => (
          <figure key={key}>
            <img src={form[key]} alt="" />
            <figcaption>{label}</figcaption>
            <label className="upload">Replace<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => replace(key, e.target)} /></label>
          </figure>
        ))}
      </div>
      {message.error && <p className="error" role="alert">{message.error}</p>}
      {message.ok && <p className="notice" role="status">{message.ok}</p>}
      <div className="toolbar"><button className="a-btn primary" disabled={busy}>Save settings</button></div>
    </form>
  );
}
