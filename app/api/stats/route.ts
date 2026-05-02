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
    `;

    type EntryRow = { day: number; col_key: string; value: string };
    const entryRows = rows as EntryRow[];

    // Count distinct days with any entry
    const daysWithEntries = new Set(entryRows.map((r) => r.day)).size;

    // Count checkbox completions
    const checkboxDone = entryRows.filter(
      (r) => r.col_key !== 'leetcode' && r.value === 'true'
    ).length;

    // Count number completions (leetcode > 0)
    const numDone = entryRows.filter(
      (r) => r.col_key === 'leetcode' && parseInt(r.value || '0') > 0
    ).length;

    const totalDone = checkboxDone + numDone;

    return NextResponse.json({
      ok: true,
      daysLogged: daysWithEntries,
      totalDone,
    });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
