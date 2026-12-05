import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { adminRoute } from '@/lib/api';
import { getProducts, saveProduct } from '@/lib/store';
import { parseProduct, slugify } from '@/lib/validate';

export const GET = adminRoute(async () => NextResponse.json({ products: await getProducts() }));

export const POST = adminRoute(async (request) => {
  const data = parseProduct(await request.json().catch(() => ({})));
  const taken = new Set((await getProducts()).map((p) => p.slug));
  const base = slugify(data.name);
  let slug = base;
  for (let i = 2; taken.has(slug); i++) slug = `${base}-${i}`;
  const product = { id: crypto.randomUUID(), slug, createdAt: Date.now(), ...data };
  await saveProduct(product);
  return NextResponse.json({ product }, { status: 201 });
});
