import 'server-only';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { Redis } from '@upstash/redis';
import { put } from '@vercel/blob';
import { seedProducts, defaultSettings } from './seed';

const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
const redis = url && token ? new Redis({ url, token }) : null;
const onVercel = Boolean(process.env.VERCEL);

const PRODUCTS = 'zentura:products';
const SETTINGS = 'zentura:settings';
const SEEDED = 'zentura:seeded';

export class SetupError extends Error {}

/* ---------- local file storage (development) ---------- */
const DIR = path.join(process.cwd(), 'data');
const DB = path.join(DIR, 'db.json');
export const UPLOAD_DIR = path.join(DIR, 'uploads');

const initial = () => ({ products: Object.fromEntries(seedProducts.map((p) => [p.id, p])), settings: {} });

async function readFileDb() {
  try {
    return JSON.parse(await fs.readFile(DB, 'utf8'));
  } catch (e) {
    if (e.code === 'ENOENT') return initial();
    throw e;
  }
}

let queue = Promise.resolve();
function updateFileDb(change) {
  const run = queue.then(async () => {
    const db = await readFileDb();
    change(db);
    await fs.mkdir(DIR, { recursive: true });
    await fs.writeFile(DB + '.tmp', JSON.stringify(db, null, 2));
    await fs.rename(DB + '.tmp', DB);
  });
  queue = run.catch(() => {});
  return run;
}

function assertWritable() {
  if (!redis && onVercel) {
    throw new SetupError('Database not connected. Add an Upstash Redis store in Vercel, then redeploy.');
  }
}

async function seedRedis() {
  if (await redis.get(SEEDED)) return;
  await redis.hset(PRODUCTS, initial().products);
  await redis.set(SEEDED, 1);
}

/* ---------- products ---------- */
export async function getProducts() {
  let map;
  if (redis) {
    await seedRedis();
    map = (await redis.hgetall(PRODUCTS)) || {};
  } else if (onVercel) {
    map = initial().products;
  } else {
    map = (await readFileDb()).products;
  }
  return Object.values(map).sort((a, b) => b.createdAt - a.createdAt);
}

export async function getProduct(slug) {
  return (await getProducts()).find((p) => p.slug === slug) || null;
}

export async function saveProduct(product) {
  assertWritable();
  if (redis) await redis.hset(PRODUCTS, { [product.id]: product });
  else await updateFileDb((db) => { db.products[product.id] = product; });
}

export async function deleteProduct(id) {
  assertWritable();
  if (redis) await redis.hdel(PRODUCTS, id);
  else await updateFileDb((db) => { delete db.products[id]; });
}

/* ---------- settings ---------- */
export async function getSettings() {
  let saved = null;
  if (redis) saved = await redis.get(SETTINGS);
  else if (!onVercel) saved = (await readFileDb()).settings;
  return { ...defaultSettings, ...(saved || {}) };
}

export async function saveSettings(settings) {
  assertWritable();
  if (redis) await redis.set(SETTINGS, settings);
  else await updateFileDb((db) => { db.settings = settings; });
}

/* ---------- images ---------- */
export async function saveImage(buffer, ext, contentType) {
  const name = `${crypto.randomUUID()}.${ext}`;
  if (process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID) {
    const blob = await put(`products/${name}`, buffer, { access: 'public', contentType });
    return blob.url;
  }
  if (onVercel) throw new SetupError('Image storage not connected. Add a public Blob store in Vercel, then redeploy.');
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOAD_DIR, name), buffer);
  return `/api/uploads/${name}`;
}

/* ---------- login attempt limit ---------- */
const attempts = new Map();
export async function countAttempt(key, windowSeconds = 900) {
  if (redis) {
    const k = `zentura:login:${key}`;
    const n = await redis.incr(k);
    if (n === 1) await redis.expire(k, windowSeconds);
    return n;
  }
  const now = Date.now();
  const hit = attempts.get(key);
  const next = hit && hit.until > now ? { n: hit.n + 1, until: hit.until } : { n: 1, until: now + windowSeconds * 1000 };
  attempts.set(key, next);
  return next.n;
}
