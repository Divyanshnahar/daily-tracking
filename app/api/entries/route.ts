import { NextRequest, NextResponse } from 'next/server';
import { getDB } from '@/lib/db';

export async function GET(req: NextRequest) {
  const monthId = req.nextUrl.searchParams.get('monthId');
  if (!monthId) {
    return NextResponse.json({ error: 'monthId required' }, { status: 400 });
  }

  try {
    const sql = getDB();
    const rows = await sql`
      SELECT day, col_key, value FROM entries
      WHERE month_id = ${monthId}
      ORDER BY day ASC
    `;

    // Transform to { [day]: { [colKey]: value } }
    const entryRows = rows as { day: number; col_key: string; value: string }[];
    const map: Record<number, Record<string, string>> = {};
    for (const row of entryRows) {
      const day = row.day;
      if (!map[day]) map[day] = {};
      map[day][row.col_key] = row.value;
    }

    return NextResponse.json({ ok: true, entries: map });
  } catch (error) {
    console.error('GET /api/entries error:', error);
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { monthId, day, colKey, value } = body as {
      monthId: string;
      day: number;
      colKey: string;
      value: string;
    };

    if (!monthId || !day || !colKey) {
      return NextResponse.json({ error: 'monthId, day, colKey required' }, { status: 400 });
    }

    const sql = getDB();
    await sql`
      INSERT INTO entries (month_id, day, col_key, value, updated_at)
      VALUES (${monthId}, ${day}, ${colKey}, ${value}, NOW())
      ON CONFLICT (month_id, day, col_key)
      DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()
    `;

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('POST /api/entries error:', error);
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
