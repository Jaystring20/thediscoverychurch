

# Pre-seed 36 Dorm Rooms (4-person capacity)

## What changes

Now that the venue is confirmed with 36 rooms (minimum 4 per room), we will:

1. **Add a "Bulk Add Rooms" feature** to the admin Dorms tab so you can quickly generate rooms by specifying a count, gender, and capacity instead of adding one by one.

2. **Pre-seed 36 rooms via database** -- insert 18 male rooms ("Male Room 1" through "Male Room 18") and 18 female rooms ("Female Room 1" through "Female Room 18"), each with capacity 4. The male/female split can be adjusted later by the admin (deleting/adding rooms as needed).

3. **Default capacity set to 4** in the "Add Room" form (already the case, no change needed).

## Technical details

### Database insert (not a migration -- data only)
Insert 36 rows into `camp_dorm_rooms`:
- 18 rows with gender="male", capacity=4, names "Male Room 1" to "Male Room 18"
- 18 rows with gender="female", capacity=4, names "Female Room 1" to "Female Room 18"

This uses the admin's authenticated session since RLS requires admin role for inserts.

### New "Bulk Add Rooms" UI in CampManagement.tsx
Add a section above the single-room form with:
- Number input for "How many rooms?"
- Gender selector
- Capacity input (default 4)
- "Generate Rooms" button that creates all rooms in one batch

This makes it easy to adjust if the room split changes (e.g., 20 male / 16 female).

### Files modified
- `src/components/admin/CampManagement.tsx` -- Add bulk room creation UI

