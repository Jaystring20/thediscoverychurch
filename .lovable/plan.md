

## Plan: Make Admin Dashboard Fully Mobile Responsive

### Overview
The admin dashboard has multiple responsive issues at 390px viewport: cramped 8-column tab grids, wide tables that overflow, and fixed-width inputs. This plan addresses all of them with a mobile-first approach.

### 1. AdminDashboard.tsx — Scrollable Tab Bar
- Replace `grid grid-cols-8` TabsList with a horizontally scrollable flex container on mobile
- Use `flex overflow-x-auto` instead of grid, so tabs scroll naturally on small screens
- Keep icon-only on mobile (already done with `hidden sm:inline`), but ensure the tab bar scrolls instead of cramming 8 items into 390px

### 2. CampManagement.tsx — Inner Tab Bar
- Same treatment for the 5-column inner TabsList: switch from `grid grid-cols-5` to scrollable flex
- Ensure tab triggers have `shrink-0` so they don't compress

### 3. CampManagement.tsx — Check-In Table → Mobile Cards
- On mobile, replace the check-in table with a stacked card layout for each camper
- Each card shows: name, gender badge, room, status badge, and action button
- Use `useIsMobile()` hook to switch between table and card views

### 4. CampManagement.tsx — Registrants Table → Mobile Cards  
- Same card treatment for the registrants table
- Card shows: name, email (truncated), gender badge, campus, and action icons

### 5. CampManagement.tsx — Stat Cards
- Change `grid-cols-2 sm:grid-cols-3 lg:grid-cols-6` to `grid-cols-2 sm:grid-cols-4 lg:grid-cols-8` for summary stats — already decent but reduce padding on mobile
- For check-in stats: `grid-cols-3` is fine but reduce `p-4` to `p-2` on mobile

### 6. CampManagement.tsx — Dorm Section
- Filter/search bar: make search input full-width on mobile with filters stacking below
- Bulk add form: already uses `flex-wrap`, but reduce fixed widths

### 7. CampManagement.tsx — Fixed Widths
- Replace `w-60`, `w-40`, `w-32` fixed widths on filter selects/inputs with responsive classes like `w-full sm:w-60`

### Files to Edit
| File | Changes |
|------|---------|
| `src/pages/AdminDashboard.tsx` | Scrollable tab bar |
| `src/components/admin/CampManagement.tsx` | Scrollable inner tabs, mobile card views for tables, responsive widths, compact stats |
| `src/components/ui/tabs.tsx` | May need minor tweak to allow overflow on TabsList |

### Technical Details
- Use existing `useIsMobile()` hook from `src/hooks/use-mobile.tsx`
- TabsList override: add `className="flex overflow-x-auto w-full [&>*]:shrink-0"` instead of grid
- Card view pattern: `{isMobile ? <MobileCardList /> : <Table />}`
- All changes are CSS/layout only — no database or logic changes

