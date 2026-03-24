

## Add Bulk Check-Out Button

Add a "Bulk Check-Out All" button next to the existing "Bulk Check-In All" button in the Check-In tab. This will check out all currently checked-in campers at once.

### Changes — `src/components/admin/CampManagement.tsx`

1. **Add state**: `isBulkCheckingOut` boolean state (same pattern as `isBulkCheckingIn`)

2. **Add handler**: `handleBulkCheckOut` function that:
   - Finds all regular campers with status `"checked_in"`
   - Updates their `camp_checkins` records to set `checked_out_at` to current timestamp
   - Shows toast with count of campers checked out
   - Refreshes data

3. **Add button**: Place a "Bulk Check-Out All ({checkedInCount})" button next to the existing Bulk Check-In button, disabled when no one is checked in or when bulk operations are in progress. Styled with a secondary/outline variant to differentiate from check-in.

1 file modified. No database changes.

