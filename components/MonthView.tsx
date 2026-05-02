'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { DEFAULT_COLUMNS, EntriesMap, CustomColumn, Column } from '@/lib/constants';
import StatsPanel from './StatsPanel';
import AddColumnModal from './AddColumnModal';

interface Props {
  monthId: string;
  monthName: string;
  totalDays: number;
  initialEntries: EntriesMap;
  initialCustomColumns: CustomColumn[];
}

const DAYS_OF_WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function getDayOfWeek(monthId: string, day: number): string {
  const [year, month] = monthId.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return DAYS_OF_WEEK[date.getDay()];
}

export default function MonthView({
  monthId,
  monthName,
  totalDays,
  initialEntries,
  initialCustomColumns,
}: Props) {
  const [entries, setEntries] = useState<EntriesMap>(initialEntries);
  const [customColumns, setCustomColumns] = useState<CustomColumn[]>(initialCustomColumns);
  const [showAddModal, setShowAddModal] = useState(false);
  const [savingKeys, setSavingKeys] = useState<Set<string>>(new Set());
  const [deletingColId, setDeletingColId] = useState<number | null>(null);
  const debounceTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  const allColumns: Column[] = [
    ...DEFAULT_COLUMNS,
    ...customColumns.map((c) => ({
      key: c.col_key,
      name: c.name,
      type: c.type,
      isDefault: false,
      emoji: c.type === 'number' ? '🔢' : '☑️',
    })),
  ];

  const saveEntry = useCallback(
    async (day: number, colKey: string, value: string) => {
      const saveKey = `${day}-${colKey}`;
      setSavingKeys((prev) => new Set(prev).add(saveKey));
      try {
        await fetch('/api/entries', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ monthId, day, colKey, value }),
        });
      } catch (e) {
        console.error('Save failed:', e);
      } finally {
        setSavingKeys((prev) => {
          const next = new Set(prev);
          next.delete(saveKey);
          return next;
        });
      }
    },
    [monthId]
  );

  const handleCheckbox = useCallback(
    (day: number, colKey: string, checked: boolean) => {
      const value = checked ? 'true' : 'false';
      setEntries((prev) => ({
        ...prev,
        [day]: { ...(prev[day] || {}), [colKey]: value },
      }));
      saveEntry(day, colKey, value);
    },
    [saveEntry]
  );

  const handleNumber = useCallback(
    (day: number, colKey: string, raw: string) => {
      const value = raw === '' ? '0' : String(Math.max(0, parseInt(raw) || 0));
      setEntries((prev) => ({
        ...prev,
        [day]: { ...(prev[day] || {}), [colKey]: raw }, // show raw while typing
      }));
      const timerKey = `${day}-${colKey}`;
      clearTimeout(debounceTimers.current[timerKey]);
      debounceTimers.current[timerKey] = setTimeout(() => {
        saveEntry(day, colKey, value);
      }, 600);
    },
    [saveEntry]
  );

  const handleAddColumn = (col: CustomColumn) => {
    setCustomColumns((prev) => [...prev, col]);
  };

  const handleDeleteColumn = async (col: CustomColumn) => {
    if (!confirm(`Delete column "${col.name}"? All data for this column will be lost.`)) return;
    setDeletingColId(col.id);
    try {
      await fetch(`/api/columns?id=${col.id}&colKey=${encodeURIComponent(col.col_key)}`, {
        method: 'DELETE',
      });
      setCustomColumns((prev) => prev.filter((c) => c.id !== col.id));
      // Remove from entries
      setEntries((prev) => {
        const next = { ...prev };
        for (const day in next) {
          const { [col.col_key]: _, ...rest } = next[+day];
          next[+day] = rest;
        }
        return next;
      });
    } catch (e) {
      console.error('Delete failed:', e);
    } finally {
      setDeletingColId(null);
    }
  };

  // Get day completion status
  const getDayStatus = (day: number) => {
    const dayEntries = entries[day] || {};
    if (Object.keys(dayEntries).length === 0) return 'empty';
    let done = 0;
    for (const col of allColumns) {
      const val = dayEntries[col.key] ?? '';
      if (col.type === 'checkbox' && val === 'true') done++;
      else if (col.type === 'number' && parseInt(val || '0') > 0) done++;
    }
    const pct = (done / allColumns.length) * 100;
    if (pct === 100) return 'complete';
    if (pct >= 50) return 'partial';
    return 'low';
  };

  const days = Array.from({ length: totalDays }, (_, i) => i + 1);

  return (
    <div className="animate-fade-in">
      {/* Stats Panel */}
      <StatsPanel
        entries={entries}
        totalDays={totalDays}
        customColumns={customColumns}
        monthName={monthName}
      />

      {/* Table controls */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-semibold text-slate-300 flex items-center gap-2">
          <svg className="w-4 h-4 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M3 14h18M10 3v18M14 3v18" />
          </svg>
          Daily Log — {totalDays} Days
        </h2>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-xl transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add Column
        </button>
      </div>

      {/* Table wrapper */}
      <div className="rounded-2xl border border-[#1e1e35] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse" style={{ minWidth: `${60 + allColumns.length * 80}px` }}>
            <thead>
              <tr className="bg-[#16162a] sticky-header">
                {/* Day column header */}
                <th className="sticky-corner bg-[#16162a] text-left p-3 border-b border-r border-[#1e1e35] min-w-[70px]">
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Day</span>
                </th>

                {/* Column headers */}
                {allColumns.map((col) => (
                  <th
                    key={col.key}
                    className="border-b border-r border-[#1e1e35] p-2 text-center last:border-r-0"
                    style={{ minWidth: col.type === 'number' ? '90px' : '70px' }}
                  >
                    <div className="flex flex-col items-center gap-1">
                      {col.emoji && <span className="text-lg leading-none">{col.emoji}</span>}
                      <span
                        className="text-xs font-medium text-slate-300 leading-tight max-w-[80px] block text-center"
                        title={col.name}
                      >
                        {col.name.length > 12 ? col.name.slice(0, 12) + '…' : col.name}
                      </span>
                      <span className="text-[10px] text-slate-500 capitalize">{col.type}</span>
                    </div>
                    {/* Delete button for custom columns */}
                    {!col.isDefault && (
                      <button
                        onClick={() => {
                          const custom = customColumns.find((c) => c.col_key === col.key);
                          if (custom) handleDeleteColumn(custom);
                        }}
                        disabled={deletingColId !== null}
                        className="mt-1 text-[10px] text-slate-500 hover:text-rose-400 transition-colors flex items-center gap-0.5 mx-auto"
                        title="Delete column"
                      >
                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                        delete
                      </button>
                    )}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {days.map((day) => {
                const status = getDayStatus(day);
                const dow = getDayOfWeek(monthId, day);
                const isWeekend = dow === 'Sun' || dow === 'Sat';

                const rowBg =
                  status === 'complete'
                    ? 'bg-emerald-950/30'
                    : status === 'partial'
                    ? 'bg-amber-950/20'
                    : isWeekend
                    ? 'bg-[#13132a]/50'
                    : '';

                const statusDot =
                  status === 'complete'
                    ? 'bg-emerald-400'
                    : status === 'partial'
                    ? 'bg-amber-400'
                    : status === 'low'
                    ? 'bg-rose-400/70'
                    : 'bg-slate-600';

                return (
                  <tr
                    key={day}
                    className={`day-row border-b border-[#1e1e35] last:border-b-0 hover:bg-[#16162a]/50 transition-colors ${rowBg}`}
                  >
                    {/* Day cell */}
                    <td className="sticky-col border-r border-[#1e1e35] p-3">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full flex-shrink-0 ${statusDot}`} />
                        <div>
                          <span className="text-sm font-bold text-white">{day}</span>
                          <span className="text-xs text-slate-500 ml-1">{dow}</span>
                        </div>
                      </div>
                    </td>

                    {/* Column cells */}
                    {allColumns.map((col) => {
                      const val = entries[day]?.[col.key] ?? '';
                      const saveKey = `${day}-${col.key}`;
                      const isSaving = savingKeys.has(saveKey);

                      return (
                        <td
                          key={col.key}
                          className="border-r border-[#1e1e35] last:border-r-0 p-2 text-center"
                        >
                          {col.type === 'checkbox' ? (
                            <div className="flex justify-center items-center relative">
                              <input
                                type="checkbox"
                                className="habit-checkbox"
                                checked={val === 'true'}
                                onChange={(e) => handleCheckbox(day, col.key, e.target.checked)}
                              />
                              {isSaving && (
                                <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-indigo-400 animate-pulse" />
                              )}
                            </div>
                          ) : (
                            <div className="flex justify-center items-center relative">
                              <input
                                type="number"
                                min={0}
                                max={99}
                                className="num-input"
                                value={val === '' || val === '0' ? '' : val}
                                placeholder="0"
                                onChange={(e) => handleNumber(day, col.key, e.target.value)}
                              />
                              {isSaving && (
                                <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-indigo-400 animate-pulse" />
                              )}
                            </div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 mt-4 text-xs text-slate-500">
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-emerald-400" />
          All tasks done
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-amber-400" />
          50%+ done
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-rose-400/70" />
          Partially started
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-slate-600" />
          Not logged
        </div>
        <div className="flex items-center gap-1.5 ml-auto">
          <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse inline-block" />
          Saving...
        </div>
      </div>

      {/* Add Column Modal */}
      {showAddModal && (
        <AddColumnModal
          onClose={() => setShowAddModal(false)}
          onAdd={handleAddColumn}
        />
      )}
    </div>
  );
}
