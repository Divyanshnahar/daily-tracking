import { notFound } from 'next/navigation';
import Link from 'next/link';
import { MONTHS, MONTH_EMOJIS, MONTH_GRADIENTS, EntriesMap } from '@/lib/constants';
import MonthView from '@/components/MonthView';

/** Always load entries from Neon at request time (static build would bake empty/stale data). */
export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ monthId: string }>;
}

async function getInitialData(monthId: string) {
  if (!process.env.DATABASE_URL) {
    return { entries: {} as EntriesMap, customColumns: [] };
  }

  try {
    const { getDB } = await import('@/lib/db');
    const sql = getDB();

    const [entryRowsRaw, colRowsRaw] = await Promise.all([
      sql`SELECT day, col_key, value FROM entries WHERE month_id = ${monthId}`,
      sql`SELECT id, name, col_key, type FROM custom_columns ORDER BY created_at ASC`,
    ]);

    type EntryRow = { day: number; col_key: string; value: unknown };
    const entryRows = entryRowsRaw as EntryRow[];
    const customColumns = colRowsRaw as {
      id: number;
      name: string;
      col_key: string;
      type: 'checkbox' | 'number';
    }[];

    // Build entries map (normalize types from DB driver)
    const entries: EntriesMap = {};
    for (const row of entryRows) {
      const day = Number(row.day);
      if (!entries[day]) entries[day] = {};
      const raw = row.value;
      const value =
        typeof raw === 'boolean' ? (raw ? 'true' : 'false') : String(raw ?? '');
      entries[day][row.col_key] = value;
    }

    return {
      entries,
      customColumns,
    };
  } catch (e) {
    console.error('Error loading data:', e);
    return { entries: {} as EntriesMap, customColumns: [] };
  }
}

export default async function MonthPage({ params }: Props) {
  const { monthId } = await params;
  const month = MONTHS.find((m) => m.id === monthId);
  if (!month) notFound();

  const { entries, customColumns } = await getInitialData(monthId);

  const emoji = MONTH_EMOJIS[month.id] || '📅';
  const gradient = MONTH_GRADIENTS[month.id] || 'from-indigo-500/30 to-purple-500/20';

  // Get prev/next month
  const monthIndex = MONTHS.findIndex((m) => m.id === monthId);
  const prevMonth = monthIndex > 0 ? MONTHS[monthIndex - 1] : null;
  const nextMonth = monthIndex < MONTHS.length - 1 ? MONTHS[monthIndex + 1] : null;

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      {/* Navigation */}
      <nav className="border-b border-[#1e1e35] bg-[#0a0a0f]/80 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors group"
          >
            <svg
              className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            <span className="text-sm font-medium">Dashboard</span>
          </Link>

          {/* Month name */}
          <div className="flex items-center gap-2">
            <span className="text-xl">{emoji}</span>
            <h1 className="text-lg font-bold text-white">
              {month.name} {month.year}
            </h1>
          </div>

          {/* Month navigation */}
          <div className="flex items-center gap-2">
            {prevMonth ? (
              <Link
                href={`/month/${prevMonth.id}`}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#1e1e35] transition-all text-sm"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                {prevMonth.name}
              </Link>
            ) : (
              <div />
            )}
            {nextMonth && (
              <Link
                href={`/month/${nextMonth.id}`}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#1e1e35] transition-all text-sm"
              >
                {nextMonth.name}
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            )}
          </div>
        </div>
      </nav>

      {/* Page header */}
      <div className={`relative bg-gradient-to-r ${gradient} border-b border-[#1e1e35] overflow-hidden`}>
        <div className="absolute inset-0 bg-[#0a0a0f]/60" />
        <div className="relative max-w-7xl mx-auto px-6 py-8">
          <div className="flex items-center gap-4">
            <div className="text-5xl">{emoji}</div>
            <div>
              <h2 className="text-3xl font-bold text-white">
                {month.name} {month.year}
              </h2>
              <p className="text-slate-300 mt-1">
                {month.days} days · Track your habits · Auto-saved
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        <MonthView
          monthId={month.id}
          monthName={`${month.name} ${month.year}`}
          totalDays={month.days}
          initialEntries={entries}
          initialCustomColumns={customColumns}
        />
      </main>
    </div>
  );
}
