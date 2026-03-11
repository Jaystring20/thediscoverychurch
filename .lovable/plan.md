

## Room Reservation System & Manual Reassignment

Three interconnected changes to give coordinators full control over room assignments.

### 1. Add `is_reserved` and `label` columns to `camp_dorm_rooms`

**Migration:**
```sql
ALTER TABLE public.camp_dorm_rooms 
  ADD COLUMN is_reserved boolean NOT NULL DEFAULT false,
  ADD COLUMN label text;
```

- `is_reserved` -- marks rooms excluded from auto-assignment (for pastorate, special guests, families)
- `label` -- optional tag like "Pastorate", "Guest Suite", "Family Room" displayed on the room card

### 2. Update auto-assign logic to skip reserved rooms

**Files:** `src/components/admin/CampManagement.tsx` (client-side auto-assign) and `supabase/functions/auto-assign-camper/index.ts` (server-side per-registrant auto-assign)

Both will filter rooms with `is_reserved === true` out of the candidate pool. Only non-reserved rooms participate in auto-assignment.

### 3. Room card UI enhancements in CampManagement.tsx

**Reserve/Unreserve toggle on each room card:**
- A small toggle or button on each room card header to mark it as reserved
- Reserved rooms show a distinct visual style (amber/gold border, "Reserved" badge) and the label text
- Inline editable label field (click to type "Pastorate", "Guest Suite", etc.)

**Manual assign/reassign campers:**
- Each room card gets an "Add Camper" button that opens a searchable dropdown of unassigned registrants (filtered to matching gender)
- Each occupant row gets a small "X" button to unassign them from that room (removes the dorm_assignment row)
- Each occupant row gets a "Move" button that opens a dropdown of other rooms (same gender) to move them directly
- When moving, the old assignment is deleted and a new one inserted in a single flow

**Unassigned campers section:**
- A collapsible section at the top of the Dorms tab showing all registrants who have no dorm assignment yet, split by gender, with a count badge
- Each unassigned camper has a "quick-assign" dropdown to pick any available room

### 4. Update DormRoom interface

```typescript
interface DormRoom {
  id: string;
  name: string;
  gender: string;
  capacity: number;
  is_reserved: boolean;
  label: string | null;
}
```

### Summary of file changes

| File | Change |
|------|--------|
| Migration | Add `is_reserved` + `label` columns |
| `auto-assign-camper/index.ts` | Filter out reserved rooms |
| `CampManagement.tsx` | Reserve toggle, label editing, manual assign/move/unassign UI, unassigned campers section, update auto-assign to skip reserved |

