

## Add Summary Stats Bar to Dorms Tab

A stats bar inserted between the room management card (line 832) and the unassigned campers section (line 834), showing key metrics at a glance.

### Changes to `src/components/admin/CampManagement.tsx`

Insert a new stats grid after the room management card (`</Card>` at line 832) and before the unassigned campers section:

- **6 stat cards** in a responsive grid (`grid-cols-2 sm:grid-cols-3 lg:grid-cols-6`):
  1. **Total Rooms** — `dormRooms.length`
  2. **Reserved** — rooms where `is_reserved === true`
  3. **Male Assigned** — male registrants with a dorm assignment
  4. **Male Unassigned** — male registrants without assignment
  5. **Female Assigned** — female registrants with a dorm assignment
  6. **Female Unassigned** — female registrants without assignment

- Each card uses a small icon (from lucide), a count, and a label
- Color-coded: reserved in amber, assigned in green, unassigned in red/orange
- All data derived from existing `dormRooms`, `registrants`, and `dormAssignments` state — no new queries needed

One file, no backend changes.

