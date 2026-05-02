'use client';

import { useMemo } from 'react';
import { DEFAULT_COLUMNS, EntriesMap, Column, CustomColumn } from '@/lib/constants';

interface Props {
  entries: EntriesMap;
  totalDays: number;
  customColumns: CustomColumn[];
  monthName: string;
}

export default function StatsPanel({ entries, totalDays, customColumns, monthName }: Props) {
  const allColumns: Column[] = [
    ...DEFAULT_COLUMNS,
    ...customColumns.map((c) => ({
      key: c.col_key,
      name: c.name,
      type: c.type,
      isDefault: false,
    })),
  ];

  const stats = useMemo(() => {
    const days = Array.from({ length: totalDays }, (_, i) => i + 1);

    // Per-column completion
    const colStats = allColumns.map((col) => {
      let done = 0;
      for (const day of days) {
        const val = entries[day]?.[col.key] ?? '';
        if (col.type === 'checkbox' && val === 'true') done++;
        else if (col.type === 'number' && parseInt(val || '0') > 0) done++;
      }
      return { col, done, pct: Math.round((done / totalDays) * 100) };
    });

    // Overall completion
    const totalPossible = allColumns.length * totalDays;
    const totalDone = colStats.reduce((a, c) => a + c.done, 0);
    const overallPct = totalPossible > 0 ? Math.round((totalDone / totalPossible) * 100) : 0;

    // Days with any entry
    const daysLogged = days.filter((d) => entries[d] && Object.keys(entries[d]).length > 0).length;

    // Current streak (from last logged day backwards)
    let currentStreak = 0;
    for (let d = totalDays; d >= 1; d--) {
      if (!entries[d] || Object.keys(entries[d]).length === 0) {
        if (currentStreak > 0) break;
        continue;
      }
      // Check if "complete" day (all checkbox cols checked, all number cols > 0)
      const complete = allColumns.every((col) => {
        const val = entries[d]?.[col.key] ?? '';
        if (col.type === 'checkbox') return val === 'true';
        return parseInt(val || '0') > 0;
      });
      if (complete) currentStreak++;
      else break;
    }

    // Best streak
    let bestStreak = 0;
    let runStreak = 0;
    for (let d = 1; d <= totalDays; d++) {
      if (!entries[d] || Object.keys(entries[d]).length === 0) {
        runStreak = 0;
        continue;
      }
      const complete = allColumns.every((col) => {
        const val = entries[d]?.[col.key] ?? '';
        if (col.type === 'checkbox') return val === 'true';
        return parseInt(val || '0') > 0;
      });
      if (complete) {
        runStreak++;
        bestStreak = Math.max(bestStreak, runStreak);
      } else {
        runStreak = 0;
      }
    }

    // Partial completion rate (days with >50% tasks done)
    let partialDays = 0;
    for (const d of days) {
      if (!entries[d] || Object.keys(entries[d]).length === 0) continue;
      const dayDone = allColumns.filter((col) => {
        const val = entries[d]?.[col.key] ?? '';
        if (col.type === 'checkbox') return val === 'true';
        return parseInt(val || '0') > 0;
      }).length;
      if (dayDone >= Math.ceil(allColumns.length * 0.5)) partialDays++;
    }

    return { colStats, overallPct, daysLogged, currentStreak, bestStreak, partialDays, totalDone };
  }, [entries, totalDays, allColumns]);

  const ringCircumference = 2 * Math.PI * 40;
  const ringOffset = ringCircumference - (stats.overallPct / 100) * ringCircumference;

  const overallColor =
    stats.overallPct >= 80 ? '#10b981' : stats.overallPct >= 50 ? '#f59e0b' : '#6366f1';

  return (
    <div className="mb-6 space-y-4 animate-fade-in">
      {/* Top stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Overall ring */}
        <div className="md:col-span-1 bg-[#11111b] border border-[#1e1e35] rounded-2xl p-5 flex items-center gap-4">
          <div className="relative flex-shrink-0">
            <svg width="90" height="90" className="-rotate-90">
              <circle cx="45" cy="45" r="40" fill="none" stroke="#1e1e35" strokeWidth="6" />
              <circle
                cx="45"
                cy="45"
                r="40"
                fill="none"
                stroke={overallColor}
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
                style={{ transition: 'stroke-dashoffset 1s ease-out' }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-xl font-bold text-white">{stats.overallPct}%</span>
            </div>
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Overall</p>
            <p className="text-sm font-semibold text-white mt-1">Completion</p>
            <p className="text-xs text-slate-500 mt-0.5">{stats.totalDone} tasks done</p>
          </div>
        </div>

        {/* Streak */}
        <div className="bg-[#11111b] border border-[#1e1e35] rounded-2xl p-5 flex flex-col justify-between">
          <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">🔥 Current Streak</p>
          <div>
            <p className="text-4xl font-bold text-white">{stats.currentStreak}</p>
            <p className="text-xs text-slate-400 mt-1">consecutive complete days</p>
          </div>
        </div>

        {/* Best streak */}
        <div className="bg-[#11111b] border border-[#1e1e35] rounded-2xl p-5 flex flex-col justify-between">
          <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">🏆 Best Streak</p>
          <div>
            <p className="text-4xl font-bold text-white">{stats.bestStreak}</p>
            <p className="text-xs text-slate-400 mt-1">days in a row</p>
          </div>
        </div>

        {/* Days logged */}
        <div className="bg-[#11111b] border border-[#1e1e35] rounded-2xl p-5 flex flex-col justify-between">
          <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">📅 Days Active</p>
          <div>
            <div className="flex items-end gap-1">
              <p className="text-4xl font-bold text-white">{stats.daysLogged}</p>
              <p className="text-slate-400 mb-1">/ {totalDays}</p>
            </div>
            <p className="text-xs text-slate-400 mt-1">{stats.partialDays} days &gt;50% done</p>
          </div>
        </div>
      </div>

      {/* Per-column stats */}
      <div className="bg-[#11111b] border border-[#1e1e35] rounded-2xl p-5">
        <h3 className="text-sm font-semibold text-slate-300 mb-4 flex items-center gap-2">
          <svg className="w-4 h-4 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          Per-Habit Performance
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-8 gap-y-3">
          {stats.colStats.map(({ col, done, pct }) => {
            const barColor =
              pct >= 80 ? '#10b981' : pct >= 50 ? '#f59e0b' : pct >= 25 ? '#6366f1' : '#ef4444';

            return (
              <div key={col.key}>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs text-slate-300 font-medium truncate max-w-[70%]">
                    {col.emoji && <span className="mr-1">{col.emoji}</span>}
                    {col.name}
                  </span>
                  <span
                    className="text-xs font-bold ml-2"
                    style={{ color: barColor }}
                  >
                    {done}/{totalDays}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[#1e1e35] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-1000"
                    style={{ width: `${pct}%`, backgroundColor: barColor }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
