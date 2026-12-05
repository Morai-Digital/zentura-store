import { NextResponse } from 'next/server';
import { adminRoute } from '@/lib/api';
import { getSettings, saveSettings } from '@/lib/store';
import { parseSettings } from '@/lib/validate';

export const PUT = adminRoute(async (request) => {
  const settings = parseSettings(await request.json().catch(() => ({})), await getSettings());
  await saveSettings(settings);
  return NextResponse.json({ settings });
});
