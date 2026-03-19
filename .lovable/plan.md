

## Plan: Camper Check-In / Check-Out System

### Overview

Add a per-camper attendance tracking system with a new database table and a new "Check-In" tab on the admin dashboard. Admins can mark individual campers as checked-in or checked-out, see real-time attendance stats, and search/filter the list.

### 1. Database: New `camp_checkins` table

Create a migration:

```sql
CREATE TABLE public.camp_checkins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  registrant_id uuid NOT NULL,
  checked_in_at timestamptz DEFAULT now(),
  checked_out_at timestamptz,
  checked_in_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.camp_checkins ENABLE ROW LEVEL SECURITY;

-- Admins/coordinators full access
CREATE POLICY "Admins and coordinators can manage checkins"
  ON public.camp_checkins FOR ALL TO public
  USING (has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'camp_coordinator'))
  WITH CHECK (has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'camp_coordinator'));

-- Anyone can view (for camper lookup)
CREATE POLICY "Anyone can view checkins"
  ON public.camp_checkins FOR SELECT TO public USING (true);
```

One row per camper. `checked_in_at` is set on arrival, `checked_out_at` is set on departure. This keeps it simple -- one record tracks arrival and departure.

### 2. UI: New "Check-In" tab in CampManagement

**File: `src/components/admin/CampManagement.tsx`**

- Expand `TabsList` from `grid-cols-4` to `grid-cols-5`, add a new "Check-In" tab with a `ClipboardCheck` icon.
- Add new state: `checkins` array fetched from `camp_checkins`, loaded in `fetchAll`.
- New `TabsContent value="checkin"` section containing:

**Stats row**: Checked In / Not Arrived / Checked Out counts (excluding pastorate).

**Camper list table** with columns:
  - Name, Gender, Room, Status (badge: Not Arrived / Checked In / Checked Out)
  - Action buttons: "Check In" / "Check Out" / "Undo"
  - Search bar to filter by name
  - Filter dropdown: All / Not Arrived / Checked In / Checked Out

**Handler functions**:
  - `handleCheckIn(registrantId)` -- inserts into

<lov-plan>

## Plan: Camper Check-In / Check-Out System

### Overview

Add a per-camper attendance tracking system with a new database table and a new "Check-In" tab on the admin dashboard. Admins can mark individual campers as checked-in or checked-out, see real-time attendance stats, and search/filter the list.

### 1. Database: New `camp_checkins` table

Create a migration:

```sql
CREATE TABLE public.camp_checkins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  registrant_id uuid NOT NULL,
  checked_in_at timestamptz DEFAULT now(),
  checked_out_at timestamptz,
  checked_in_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.camp_checkins ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins and coordinators can manage checkins"
  ON public.camp_checkins FOR ALL TO public
  USING (has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'camp_coordinator'))
  WITH CHECK (has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'camp_coordinator'));

CREATE POLICY "Anyone can view checkins"
  ON public.camp_checkins FOR SELECT TO public USING (true);
```

One row per camper. `checked_in_at` set on arrival, `checked_out_at` set on departure.

### 2. UI: New "Check-In" tab in CampManagement

**File: `src/components/admin/CampManagement.tsx`**

- Expand `TabsList` from `grid-cols-4` to `grid-cols-5`, add a "Check-In" tab with `ClipboardCheck` icon.
- Fetch `camp_checkins` data in the existing `fetchAll` function.
- New `TabsContent value="checkin"` containing:

**Stats row (3 cards)**:
- Not Arrived (red) -- no checkin record
- Checked In (green) -- has `checked_in_at`, no `checked_out_at`
- Checked Out (blue) -- has `checked_out_at`

Counts exclude pastorate/reserved campers.

**Searchable camper table** with columns:
| Name | Gender | Room | Status | Action |
|------|--------|------|--------|--------|
| Camper name | M/F badge | Room name or "Unassigned" | Badge (Not Arrived / Checked In / Checked Out) | Button |

- Search bar to filter by name
- Filter dropdown: All / Not Arrived / Checked In / Checked Out
- "Bulk Check-In All" button for mass arrival processing

**Handler functions**:
- `handleCheckIn(registrantId)` -- inserts a row into `camp_checkins` with `checked_in_at = now()`
- `handleCheckOut(registrantId)` -- updates the existing row setting `checked_out_at = now()`
- `handleUndoCheckIn(registrantId)` -- deletes the checkin row (resets to Not Arrived)
- `handleBulkCheckIn()` -- inserts rows for all campers not yet checked in

### 3. Camper Lookup Integration

**File: `src/components/camp/CamperLookup.tsx`** (if it exists)

Show the camper's check-in status on their lookup profile so room leaders or campers themselves can see their arrival status.

### Summary

| Type | What |
|------|------|
| Migration | Create `camp_checkins` table with RLS |
| Code change | Add Check-In tab with stats, searchable table, and action buttons |
| Code change | Show check-in status in camper lookup |

