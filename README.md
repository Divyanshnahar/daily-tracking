# Daily Routine Tracker 📋

A full-stack Next.js app to track your daily habits from **May 2025 → May 2026**, backed by **NeonDB**.

## Features

- 📅 13 months dashboard (May 2025 – May 2026)
- ✅ 7 built-in daily habit columns (Wake up, Blog, Exercise, Contest, LeetCode, Core Subject, Intern Work)
- ➕ Add unlimited custom columns (checkbox or number type)
- 📊 Performance stats: completion %, streaks, per-habit bars
- 💾 Auto-save to NeonDB (upsert on every change)
- 🌙 Dark theme with color-coded day completion
- 📱 Responsive + horizontally scrollable table

---

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure NeonDB

1. Go to [https://console.neon.tech](https://console.neon.tech) and create a free project
2. Copy the connection string from **Connection Details**
3. Create `.env.local` in the project root:

```env
DATABASE_URL=postgresql://user:password@ep-xxxxx.region.neon.tech/neondb?sslmode=require
```

> The app auto-creates tables on first run — no manual SQL needed.

### 3. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Database Schema

Two tables are auto-created:

### `entries`
| Column     | Type    | Description                        |
|------------|---------|------------------------------------|
| id         | SERIAL  | Primary key                        |
| month_id   | TEXT    | Format: `2025-05`                 |
| day        | INTEGER | 1–31                               |
| col_key    | TEXT    | Column identifier (e.g. `wake_up`) |
| value      | TEXT    | `"true"/"false"` or number string  |
| updated_at | TIMESTAMP | Last update time                 |

### `custom_columns`
| Column     | Type    | Description                        |
|------------|---------|------------------------------------|
| id         | SERIAL  | Primary key                        |
| name       | TEXT    | Display name                       |
| col_key    | TEXT    | Unique identifier                  |
| type       | TEXT    | `"checkbox"` or `"number"`         |
| created_at | TIMESTAMP | Creation time                    |

---

## Default Columns

| Emoji | Name              | Type     |
|-------|-------------------|----------|
| ⏰   | 6:00 AM Wake Up   | Checkbox |
| 📖   | Read a Blog       | Checkbox |
| 💪   | Exercise          | Checkbox |
| 🏆   | Give a Contest    | Checkbox |
| 🧩   | LeetCode Questions| Number   |
| 📚   | Study Core Subject| Checkbox |
| 💼   | Intern Work       | Checkbox |

---

## Project Structure

```
daily-tracker/
├── app/
│   ├── layout.tsx              # Root layout (dark theme)
│   ├── page.tsx                # Dashboard with all months
│   ├── globals.css             # Custom styles
│   ├── month/[monthId]/
│   │   └── page.tsx            # Month tracker page
│   └── api/
│       ├── init/route.ts       # DB initialization
│       ├── entries/route.ts    # CRUD for daily entries
│       ├── columns/route.ts    # CRUD for custom columns
│       └── stats/route.ts      # Month stats for dashboard
├── components/
│   ├── MonthCard.tsx           # Dashboard month card
│   ├── MonthView.tsx           # Interactive tracker table
│   ├── StatsPanel.tsx          # Performance stats display
│   └── AddColumnModal.tsx      # Add custom column modal
└── lib/
    ├── db.ts                   # NeonDB connection
    └── constants.ts            # Columns, months, types
```

## Build for production

```bash
npm run build
npm start
```
