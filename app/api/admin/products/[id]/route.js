import { NextResponse } from 'next/server';
import { adminRoute, fail } from '@/lib/api';
import { deleteProduct, getProducts, saveProduct } from '@/lib/store';
import { parseProduct } from '@/lib/validate';

const find = async (id) => (await getProducts()).find((p) => p.id === id);

export const PUT = adminRoute(async (request, { params }) => {
  const existing = await find((await params).id);
  if (!existing) return fail('Item not found.', 404);
  const data = parseProduct(await request.json().catch(() => ({})));
  const product = { ...existing, ...data };
  await saveProduct(product);
  return NextResponse.json({ product });
});

export const DELETE = adminRoute(async (_request, { params }) => {
  const existing = await find((await params).id);
  if (!existing) return fail('Item not found.', 404);
  await deleteProduct(existing.id);
  return NextResponse.json({ ok: true });
});
