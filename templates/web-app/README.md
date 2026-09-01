# Web App Starter

Internal dashboard app shell — persistent sidebar navigation, a top bar, and
a stat-card + table layout for data-dense admin/ops products. This project
was initialized from Monovie Web Factory v1.2.

## What's already built

- App shell layout (`app/layout.tsx`, `components/sidebar.tsx`): sidebar
  nav, top bar, and content area, shared across every page you add
- Dashboard content (`app/page.tsx`): stat cards and a recent-activity table
  using `components/ui/card.tsx`
- Tailwind CSS + shadcn-style primitives (`components/ui`) + Lucide icons
- JetBrains Mono loaded for numeric/data figures, Inter for everything else

## What you still need to wire up per project

- **Data**: the stats and table rows in `app/page.tsx` are hardcoded sample
  values. Replace them with a real data source (Supabase query, internal
  API) once one exists.
- **Navigation**: `components/sidebar.tsx`'s nav items all point to `/` —
  add real routes as you build out Orders, Customers, Settings, etc., and
  update `current` to reflect the active route.
- **Auth**: there's no authentication yet. Add it before this ships with
  real data behind it.
