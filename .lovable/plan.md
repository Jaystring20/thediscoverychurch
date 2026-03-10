

## Protect Reserved Room Assignments During Auto-Assign

### Problem
The current `autoAssignDorms` function (line 492) **deletes ALL dorm assignments** before re-assigning. This means if you manually place people into reserved rooms first, running auto-assign will wipe those placements.

### Fix

**File:** `src/components/admin/CampManagement.tsx`

**1. Preserve reserved room assignments during auto-assign (line 492)**

Instead of deleting all assignments, only delete assignments for **non-reserved rooms**:
- Get the IDs of all reserved rooms
- Delete only assignments where `room_id` is NOT in the reserved room set
- This keeps anyone manually placed into reserved rooms untouched

**2. Exclude already-assigned registrants from the auto-assign pool**

After preserving reserved-room assignments, filter out registrants who are already assigned to reserved rooms so they don't get double-assigned to a non-reserved room.

**3. Add a confirmation dialog before auto-assign**

Since auto-assign is destructive (clears non-reserved assignments), show an AlertDialog confirming: "This will reassign all campers in non-reserved rooms. Reserved room assignments will be preserved. Continue?"

### No other changes needed

- Reserved rooms are already skipped in the assignment loop (line 495: `!r.is_reserved`)
- Moving campers into reserved rooms already works via the Move dialog (it shows all rooms including reserved)
- The edge function `auto-assign-camper` already filters reserved rooms
- Notes, labels, and all room card details are already in place

### Summary

| Area | Change |
|------|--------|
| `CampManagement.tsx` | Change auto-assign delete to skip reserved-room assignments |
| `CampManagement.tsx` | Filter out reserved-room occupants from auto-assign pool |
| `CampManagement.tsx` | Add confirmation dialog before running auto-assign |

