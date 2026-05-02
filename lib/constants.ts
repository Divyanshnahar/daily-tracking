export interface Column {
  key: string;
  name: string;
  type: 'checkbox' | 'number';
  isDefault: boolean;
  emoji?: string;
}

export interface CustomColumn {
  id: number;
  name: string;
  col_key: string;
  type: 'checkbox' | 'number';
}

export const DEFAULT_COLUMNS: Column[] = [
  { key: 'wake_up', name: '6:00 AM Wake Up', emoji: '⏰', type: 'checkbox', isDefault: true },
  { key: 'read_blog', name: 'Read a Blog', emoji: '📖', type: 'checkbox', isDefault: true },
  { key: 'exercise', name: 'Exercise', emoji: '💪', type: 'checkbox', isDefault: true },
  { key: 'contest', name: 'Give a Contest', emoji: '🏆', type: 'checkbox', isDefault: true },
  { key: 'leetcode', name: 'LeetCode Questions', emoji: '🧩', type: 'number', isDefault: true },
  { key: 'core_subject', name: 'Study Core Subject', emoji: '📚', type: 'checkbox', isDefault: true },
  { key: 'intern_work', name: 'Intern Work', emoji: '💼', type: 'checkbox', isDefault: true },
];

export const MONTHS = [
  { id: '2025-05', name: 'May', year: '2025', days: 31 },
  { id: '2025-06', name: 'June', year: '2025', days: 30 },
  { id: '2025-07', name: 'July', year: '2025', days: 31 },
  { id: '2025-08', name: 'August', year: '2025', days: 31 },
  { id: '2025-09', name: 'September', year: '2025', days: 30 },
  { id: '2025-10', name: 'October', year: '2025', days: 31 },
  { id: '2025-11', name: 'November', year: '2025', days: 30 },
  { id: '2025-12', name: 'December', year: '2025', days: 31 },
  { id: '2026-01', name: 'January', year: '2026', days: 31 },
  { id: '2026-02', name: 'February', year: '2026', days: 28 },
  { id: '2026-03', name: 'March', year: '2026', days: 31 },
  { id: '2026-04', name: 'April', year: '2026', days: 30 },
  { id: '2026-05', name: 'May', year: '2026', days: 31 },
];

export const MONTH_GRADIENTS: Record<string, string> = {
  '2025-05': 'from-violet-600/40 to-pink-600/20',
  '2025-06': 'from-amber-500/40 to-orange-600/20',
  '2025-07': 'from-cyan-500/40 to-blue-600/20',
  '2025-08': 'from-emerald-500/40 to-teal-600/20',
  '2025-09': 'from-orange-500/40 to-red-600/20',
  '2025-10': 'from-red-600/40 to-rose-600/20',
  '2025-11': 'from-amber-600/40 to-yellow-500/20',
  '2025-12': 'from-blue-600/40 to-indigo-600/20',
  '2026-01': 'from-sky-500/40 to-cyan-600/20',
  '2026-02': 'from-pink-500/40 to-rose-500/20',
  '2026-03': 'from-green-500/40 to-emerald-600/20',
  '2026-04': 'from-purple-500/40 to-violet-600/20',
  '2026-05': 'from-indigo-500/40 to-purple-600/20',
};

export const MONTH_EMOJIS: Record<string, string> = {
  '2025-05': '🌸',
  '2025-06': '☀️',
  '2025-07': '🌊',
  '2025-08': '🍃',
  '2025-09': '🍂',
  '2025-10': '🎃',
  '2025-11': '🍁',
  '2025-12': '❄️',
  '2026-01': '🎆',
  '2026-02': '💝',
  '2026-03': '🌱',
  '2026-04': '🌷',
  '2026-05': '🌺',
};

export type EntriesMap = {
  [day: number]: {
    [colKey: string]: string;
  };
};
