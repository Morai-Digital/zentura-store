import fs from 'node:fs/promises';
import path from 'node:path';
import { UPLOAD_DIR } from '@/lib/store';

// Serves images saved on disk during local development (production uses Vercel Blob).
export async function GET(_request, { params }) {
  const { name } = await params;
  const match = /^[\w-]+\.(jpg|png|webp)$/.exec(name);
  if (!match) return new Response('Not found', { status: 404 });
  try {
    const data = await fs.readFile(path.join(UPLOAD_DIR, name));
    const type = match[1] === 'jpg' ? 'image/jpeg' : `image/${match[1]}`;
    return new Response(data, { headers: { 'Content-Type': type, 'Cache-Control': 'public, max-age=31536000, immutable' } });
  } catch {
    return new Response('Not found', { status: 404 });
  }
}
