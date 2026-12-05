export class ValidationError extends Error {}
const need = (ok, message) => { if (!ok) throw new ValidationError(message); };
const text = (v, max) => String(v ?? '').trim().slice(0, max);
const isImage = (v) => typeof v === 'string' && v.length < 600 && (/^\/(img|api\/uploads)\/[\w.-]+$/.test(v) || /^https:\/\/[\w-]+\.public\.blob\.vercel-storage\.com\//.test(v));

function amount(v, label, { optional = false } = {}) {
  if (v === '' || v === null || v === undefined) {
    need(optional, `${label} is required.`);
    return null;
  }
  const n = Number(v);
  need(Number.isInteger(n) && n >= 0 && n <= 10_000_000, `${label} must be a whole number in rupees.`);
  return n;
}

function prices(input, label, optional) {
  const price = amount(input.price, `${label}price`, { optional });
  const salePrice = amount(input.salePrice, `${label}discounted price`, { optional: true });
  need(price === null || price > 0, `${label}price must be more than 0.`);
  need(salePrice === null || (price !== null && salePrice > 0 && salePrice < price),
    `${label}discounted price must be more than 0 and lower than the original price.`);
  return { price, salePrice };
}

export function parseProduct(input = {}) {
  const name = text(input.name, 120);
  need(name, 'Item name is required.');
  const sizes = [...new Set((input.sizes || []).map((s) => text(s, 12)).filter(Boolean))].slice(0, 20);
  need(sizes.length, 'Add at least one size.');
  const colors = (input.colors || []).slice(0, 20).map((c) => {
    const colorName = text(c.name, 40);
    need(colorName, 'Every colour needs a name.');
    const hex = /^#[0-9a-fA-F]{6}$/.test(c.hex) ? c.hex : '#888888';
    const images = (c.images || []).filter(isImage).slice(0, 12);
    need(images.length, `Add at least one image for ${colorName}.`);
    return { name: colorName, hex, images, ...prices(c, `${colorName}: `, true) };
  });
  need(colors.length, 'Add at least one colour.');
  need(new Set(colors.map((c) => c.name.toLowerCase())).size === colors.length, 'Colour names must be different.');

  const columns = (input.sizeChart?.columns || []).map((c) => text(c, 30)).filter(Boolean).slice(0, 8);
  const rows = (input.sizeChart?.rows || []).slice(0, 30)
    .map((r) => columns.map((_, i) => text(r[i], 30)))
    .filter((r) => r.some(Boolean));

  return {
    name,
    category: text(input.category, 40),
    ...prices(input, '', false),
    description: text(input.description, 1500),
    material: text(input.material, 300),
    sizes,
    colors,
    sizeChart: { columns, rows, note: text(input.sizeChart?.note, 300) },
    featured: Boolean(input.featured),
  };
}

export function parseSettings(input = {}, current) {
  const out = {};
  const lengths = { heroEyebrow: 60, heroTitle: 60, heroText: 300, about: 800, phone: 30, email: 100, address: 200, hours: 100, deliveryTime: 40 };
  for (const [key, max] of Object.entries(lengths)) out[key] = text(input[key] ?? current[key], max);
  out.whatsapp = text(input.whatsapp ?? current.whatsapp, 20).replace(/\D/g, '');
  need(out.whatsapp.length >= 10, 'WhatsApp number needs the country code, e.g. 94771234567.');
  need(!out.email || /^\S+@\S+\.\S+$/.test(out.email), 'Email address looks wrong.');
  for (const key of ['instagram', 'facebook', 'tiktok']) {
    out[key] = text(input[key] ?? current[key], 200);
    need(!out[key] || out[key].startsWith('https://'), `${key} link must start with https://`);
  }
  for (const key of ['heroImage', 'storyImage']) {
    out[key] = input[key] ?? current[key];
    need(isImage(out[key]), 'Upload the banner images again.');
  }
  out.deliveryFee = amount(input.deliveryFee ?? current.deliveryFee, 'Delivery fee');
  out.codAdvance = amount(input.codAdvance ?? current.codAdvance, 'COD advance');
  return out;
}

export const slugify = (name) =>
  name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80) || 'item';
