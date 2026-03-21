

## Highlight Pastors in Activity Teams Print Roster

### Problem
The printed Activity Teams roster doesn't identify which members are pastors/pastorate. All members look the same in the table.

### Solution
In the `handlePrint` function inside `CampManagement.tsx` (lines 1745-1762), add pastor identification:

1. **Determine pastorate members** — Build a Set of registrant IDs who are assigned to reserved rooms (`is_reserved = true` in `camp_dorm_rooms`), using the same logic already used elsewhere in the file.

2. **Highlight pastor rows** — For each row in the printed table:
   - If the registrant is in the pastorate Set, give the row a light amber/gold background (`#fef3c7`)
   - Bold the pastor's name
   - Add a "👑 Pastor" badge in a new "Role" column

3. **Add a Role column** to the table header (after Campus)

### File
`src/components/admin/CampManagement.tsx` — modify the print handler (lines 1749-1757) to:
- Build `pastorateIds` Set from `dormRooms` + `dormAssignments` (same pattern as line 1879)
- Add Role column to thead
- Conditionally style pastor rows with background highlight and badge

Single file, ~15 lines changed in the print HTML builder.

