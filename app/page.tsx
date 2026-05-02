import Link from 'next/link';
import MonthCard from '@/components/MonthCard';
import { MONTHS } from '@/lib/constants';

// Initialize DB on first load (server-side)
async function ensureDB() {
  try {
    // Only run in server context where DATABASE_URL is available
    if (process.env.DATABASE_URL) {
      const { initDB } = await import('@/lib/db');
      await initDB();
    }
  } catch (e) {
    // Silently fail - will show error when user interacts
    console.error('DB init error:', e);
  }
}

export default async function Dashboard() {
  await ensureDB();

  // Find current month
  const now = new Date();
  const currentMonthId = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      {/* Navigation */}
      <nav className="border-b border-[#1e1e35] bg-[#0a0a0f]/80 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-lg">
              📋
            </div>
            <span className="font-bold text-white text-lg">Daily Tracker</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            May 2025 – May 2026
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-10">
        {/* Hero section */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/20 rounded-full px-4 py-2 mb-6">
            <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse" />
            <span className="text-indigo-300 text-sm font-medium">1 Year Journey · 365 Days</span>
          </div>

          <h1 className="text-5xl font-bold text-white mb-4">
            Daily Routine{' '}
            <span className="gradient-text">Tracker</span>
          </h1>

          <p className="text-slate-400 text-lg max-w-xl mx-auto">
            Build consistency, track your habits, and achieve your goals — one day at a time.
          </p>

          {/* Quick stats bar */}
          <div className="flex flex-wrap justify-center gap-6 mt-8">
            {[
              { label: 'Habits tracked', value: '7+', icon: '✅' },
              { label: 'Months', value: '13', icon: '📅' },
              { label: 'Custom columns', value: '∞', icon: '➕' },
              { label: 'Auto-save', value: 'On', icon: '💾' },
            ].map((item) => (
              <div
                key={item.label}
                className="flex items-center gap-2 bg-[#11111b] border border-[#1e1e35] rounded-xl px-4 py-2"
              >
                <span>{item.icon}</span>
                <div className="text-left">
                  <div className="text-sm font-bold text-white">{item.value}</div>
                  <div className="text-xs text-slate-500">{item.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Month grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {MONTHS.map((month) => (
            <MonthCard
              key={month.id}
              month={month}
              isCurrentMonth={month.id === currentMonthId}
            />
          ))}
        </div>

        {/* Footer */}
        <div className="mt-16 text-center text-slate-600 text-sm">
          <p>Click any month to view and edit your daily routine</p>
          <p className="mt-1">All data auto-saved to NeonDB ⚡</p>
        </div>
      </main>
    </div>
  );
}
