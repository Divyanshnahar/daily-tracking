'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { MONTH_GRADIENTS, MONTH_EMOJIS } from '@/lib/constants';

interface Props {
  month: { id: string; name: string; year: string; days: number };
  isCurrentMonth?: boolean;
}

interface Stats {
  daysLogged: number;
  totalDone: number;
}

export default function MonthCard({ month, isCurrentMonth }: Props) {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/stats?monthId=${month.id}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.ok) setStats(data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [month.id]);

  const gradient = MONTH_GRADIENTS[month.id] || 'from-indigo-500/30 to-purple-500/20';
  const emoji = MONTH_EMOJIS[month.id] || '📅';

  // completion % = daysLogged / totalDays * 100
  const pct = stats ? Math.round((stats.daysLogged / month.days) * 100) : 0;

  const ringColor =
    pct >= 80
      ? '#10b981'
      : pct >= 50
      ? '#f59e0b'
      : pct >= 20
      ? '#6366f1'
      : '#2d2d50';

  const circumference = 2 * Math.PI * 28;
  const strokeDash = circumference - (pct / 100) * circumference;

  return (
    <Link href={`/month/${month.id}`}>
      <div
        className={`group relative rounded-2xl p-[1px] bg-gradient-to-br ${gradient} hover:scale-[1.02] transition-all duration-300 cursor-pointer`}
      >
        <div className="relative rounded-2xl bg-[#11111b] p-5 h-full overflow-hidden">
          {/* Background decoration */}
          <div
            className={`absolute -top-8 -right-8 w-24 h-24 rounded-full bg-gradient-to-br ${gradient} opacity-20 blur-xl group-hover:opacity-40 transition-opacity duration-300`}
          />

          {/* Current month badge */}
          {isCurrentMonth && (
            <span className="absolute top-3 right-3 text-xs bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-full px-2 py-0.5 font-medium">
              Current
            </span>
          )}

          {/* Header */}
          <div className="flex items-start gap-3 mb-5">
            <span className="text-3xl">{emoji}</span>
            <div>
              <h3 className="text-lg font-bold text-white">{month.name}</h3>
              <p className="text-sm text-slate-400">{month.year}</p>
            </div>
          </div>

          {/* Ring + stats */}
          <div className="flex items-center gap-4">
            {/* Progress ring */}
            <div className="relative flex-shrink-0">
              <svg width="72" height="72" className="-rotate-90">
                <circle cx="36" cy="36" r="28" fill="none" stroke="#1e1e35" strokeWidth="5" />
                <circle
                  cx="36"
                  cy="36"
                  r="28"
                  fill="none"
                  stroke={ringColor}
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={loading ? circumference : strokeDash}
                  style={{ transition: 'stroke-dashoffset 0.8s ease-out, stroke 0.3s' }}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-sm font-bold text-white">
                  {loading ? '…' : `${pct}%`}
                </span>
              </div>
            </div>

            {/* Stats */}
            <div className="flex-1 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Days logged</span>
                <span className="text-white font-semibold">
                  {loading ? '—' : `${stats?.daysLogged ?? 0} / ${month.days}`}
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Tasks done</span>
                <span className="text-white font-semibold">
                  {loading ? '—' : stats?.totalDone ?? 0}
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-[#1e1e35] overflow-hidden mt-1">
                <div
                  className="h-full rounded-full transition-all duration-1000"
                  style={{
                    width: loading ? '0%' : `${pct}%`,
                    background:
                      pct >= 80
                        ? 'linear-gradient(90deg, #10b981, #34d399)'
                        : pct >= 50
                        ? 'linear-gradient(90deg, #f59e0b, #fbbf24)'
                        : 'linear-gradient(90deg, #6366f1, #818cf8)',
                  }}
                />
              </div>
            </div>
          </div>

          {/* Footer arrow */}
          <div className="mt-4 flex justify-end">
            <span className="text-slate-500 text-sm group-hover:text-indigo-400 transition-colors duration-200 flex items-center gap-1">
              Open tracker
              <svg
                className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
