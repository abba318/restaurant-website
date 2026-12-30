import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';

export const runtime = 'nodejs';

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!uuidPattern.test(id)) return NextResponse.json({ error: 'Image not found.' }, { status: 404 });

  try {
    const result = await pool.query('SELECT content_type,image_data FROM menu_images WHERE id=$1', [id]);
    if (!result.rowCount) return NextResponse.json({ error: 'Image not found.' }, { status: 404 });
    return new Response(new Uint8Array(result.rows[0].image_data), {
      headers: {
        'Content-Type': result.rows[0].content_type,
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch {
    return NextResponse.json({ error: 'Image unavailable.' }, { status: 503 });
  }
}
