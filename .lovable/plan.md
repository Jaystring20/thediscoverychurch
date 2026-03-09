

## Room Condition Checklist

Add a checklist system where room leaders can document room condition at check-in and check-out, accessible via the CamperLookup flow (since room leaders are registrants, not authenticated users).

### 1. Database: New `camp_room_checklists` table

**Migration:**
```sql
CREATE TABLE public.camp_room_checklists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id uuid NOT NULL REFERENCES public.camp_dorm_rooms(id) ON DELETE CASCADE,
  submitted_by uuid NOT NULL REFERENCES public.camp_registrants(id) ON DELETE CASCADE,
  check_type text NOT NULL, -- 'check_in' or 'check_out'
  lights_working boolean NOT NULL DEFAULT false,
  fans_working boolean NOT NULL DEFAULT false,
  beds_intact boolean NOT NULL DEFAULT false,
  bathroom_clean boolean NOT NULL DEFAULT false,
  windows_ok boolean NOT NULL DEFAULT false,
  floor_clean boolean NOT NULL DEFAULT false,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.camp_room_checklists ENABLE ROW LEVEL SECURITY;

-- Anyone can insert (room leaders submitting via lookup)
CREATE POLICY "Anyone can submit room checklist"
  ON public.camp_room_checklists FOR INSERT
  WITH CHECK (true);

-- Anyone can view (needed for lookup display + admin)
CREATE POLICY "Anyone can view room checklists"
  ON public.camp_room_checklists FOR SELECT
  USING (true);

-- Admins can manage
CREATE POLICY "Admins can manage room checklists"
  ON public.camp_room_checklists FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role));
```

### 2. Update `CamperLookup.tsx` — Room Leader Checklist UI

When the lookup result shows the camper is the **room leader** (check `camp_dorm_rooms.leader_id` matches their registrant ID):

- Display a "Room Condition Checklist" card below their assignments
- Two tabs/buttons: "Check-In" and "Check-Out"
- 6 toggle items: Lights Working, Fans Working, Beds Intact, Bathroom Clean, Windows OK, Floor Clean
- Optional notes textarea
- Submit button that inserts into `camp_room_checklists`
- Show previously submitted checklists if they exist (with timestamps)
- Non-leaders see nothing extra

### 3. Update `CampManagement.tsx` — Admin View

In the dorm room cards, add a small clipboard icon that shows checklist status:
- Green check if both check-in and check-out submitted
- Yellow dot if only check-in submitted
- No icon if nothing submitted yet
- Clicking opens a popover/dialog showing the checklist details

### Files changed

| File | Change |
|------|--------|
| Migration | New `camp_room_checklists` table |
| `src/components/camp/CamperLookup.tsx` | Room leader checklist form + display |
| `src/components/admin/CampManagement.tsx` | Checklist status indicator on room cards |

