import { NextRequest, NextResponse } from 'next/server';
import { getDB } from '@/lib/db';

export async function GET() {
  try {
    const sql = getDB();
    const rows = await sql`
      SELECT id, name, col_key, type FROM custom_columns ORDER BY created_at ASC
    `;
    return NextResponse.json({ ok: true, columns: rows });
  } catch (error) {
    console.error('GET /api/columns error:', error);
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, type } = body as { name: string; type: 'checkbox' | 'number' };

    if (!name || !type) {
      return NextResponse.json({ error: 'name and type required' }, { status: 400 });
    }

    if (!['checkbox', 'number'].includes(type)) {
      return NextResponse.json({ error: 'type must be checkbox or number' }, { status: 400 });
    }

    // Generate a unique key from name
    const baseKey = 'custom_' + name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
    const uniqueKey = baseKey + '_' + Date.now();

    const sql = getDB();
    const rows = await sql`
      INSERT INTO custom_columns (name, col_key, type)
      VALUES (${name.trim()}, ${uniqueKey}, ${type})
      RETURNING id, name, col_key, type
    `;

    const rowsArr = rows as { id: number; name: string; col_key: string; type: string }[];
    return NextResponse.json({ ok: true, column: rowsArr[0] });
  } catch (error) {
    console.error('POST /api/columns error:', error);
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const id = req.nextUrl.searchParams.get('id');
    const colKey = req.nextUrl.searchParams.get('colKey');

    if (!id || !colKey) {
      return NextResponse.json({ error: 'id and colKey required' }, { status: 400 });
    }

    const sql = getDB();
    // Delete all entries for this column first
    await sql`DELETE FROM entries WHERE col_key = ${colKey}`;
    // Delete the column
    await sql`DELETE FROM custom_columns WHERE id = ${parseInt(id)}`;

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('DELETE /api/columns error:', error);
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
