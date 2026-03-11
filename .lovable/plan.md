

## Allow Mixed-Gender (Family) Rooms & Assign Campers to Reserved Rooms

### Problem
Currently, rooms are strictly gendered ("male"/"female"), and the "Add Camper" UI on room cards only shows unassigned campers matching the room's gender. This prevents assigning a pastor and their spouse together in a reserved family room.

### Changes

**1. Add "family" as a gender option for rooms**

In `CampManagement.tsx`, everywhere room gender is selectable (single room creation, bulk creation), add a third option: `"family"`. This is only meaningful for reserved rooms but available generally.

**2. Update "Add Camper" filtering for family rooms**

When `room.gender === "family"`, show ALL unassigned campers (both male and female) instead of filtering by gender. The existing code at line ~1152:
```
const unassignedForGender = registrants.filter((r) => r.gender === room.gender && !assignedIds.has(r.id));
```
becomes: if room gender is "family", skip the gender filter.

**3. Update "Move Camper" dialog filtering**

The move dialog (line ~1485) filters target rooms by `rm.gender === reg?.gender`. For family rooms, also allow them as targets regardless of camper gender. And if moving FROM a family room, show all rooms matching the camper's gender plus other family rooms.

**4. Update unassigned campers quick-assign dropdown**

The unassigned section (line ~1106) filters available rooms by `rm.gender === gender`. Also include family rooms with capacity in that list.

**5. Update room card visuals**

Family rooms get a distinct gradient header (e.g., purple gradient) and a "Family" badge instead of "male"/"female". The `isMale` variable logic needs a third branch.

**6. Update auto-assign to skip family rooms**

Auto-assign already skips reserved rooms, so family rooms (which should be reserved) are naturally excluded. No change needed if family rooms are always reserved. Add a note in the UI that family rooms should be reserved.

### Summary

| Area | Change |
|------|--------|
| Room gender select inputs | Add "family" option |
| Add Camper filter | Show all genders for family rooms |
| Move Camper dialog filter | Include family rooms for any camper |
| Unassigned quick-assign | Include family rooms in available list |
| Room card visuals | Purple gradient + "Family" badge for family rooms |
| Auto-assign | No change needed (family rooms = reserved = already skipped) |

No database migration needed -- the `gender` column is `text`, not an enum.

