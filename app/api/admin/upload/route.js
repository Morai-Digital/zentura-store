import { NextResponse } from 'next/server';
import { adminRoute, fail } from '@/lib/api';
import { saveImage } from '@/lib/store';

// Check the file's first bytes rather than trusting its name or declared type.
function detect(b) {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return ['jpg', 'image/jpeg'];
  if (b.subarray(0, 4).toString('hex') === '89504e47') return ['png', 'image/png'];
  if (b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP') return ['webp', 'image/webp'];
  return null;
}

export const POST = adminRoute(async (request) => {
  const file = (await request.formData()).get('file');
  if (!file || typeof file === 'string') return fail('No file received.');
  if (file.size > 4 * 1024 * 1024) return fail('Image must be under 4 MB.');
  const buffer = Buffer.from(await file.arrayBuffer());
  const type = detect(buffer);
  if (!type) return fail('Only JPG, PNG or WEBP images are allowed.');
  return NextResponse.json({ url: await saveImage(buffer, ...type) }, { status: 201 });
});
