

## Fun Room Card Design + Room Leader System

Two changes: make the dorm room cards visually engaging, and add a room leader assignment system for accountability.

### 1. Database: Add `leader_id` to `camp_dorm_rooms`

**Migration:**
```sql
ALTER TABLE public.camp_dorm_rooms
  ADD COLUMN leader_id uuid REFERENCES public.camp_registrants(id) ON DELETE SET NULL;
```

This references a registrant already assigned to the room, serving as the contact person responsible for keys and room condition.

### 2. Visual Room Card Redesign in `CampManagement.tsx`

Transform the current plain cards into a more visual, fun layout:

- **Room icon header** with a colored gradient strip at the top (blue for male, pink for female, amber overlay for reserved)
- **Occupancy progress bar** replacing the plain "X / Y occupants" text — a visual fill bar showing how full the room is (green when low, amber when near capacity, red when full)
- **Door/bed icon** with the room number prominently displayed
- **Occupant avatars** shown as small circular initials (first letter of name) in a row, with a tooltip showing full name + campus on hover
- **Leader badge**: the assigned leader gets a crown/star icon next to their name and is listed first

### 3. Room Leader Assignment UI

On each occupant row inside a room card:

- Add a small **crown icon button** that appears on hover (alongside the existing Move and X buttons)
- Clicking it sets that registrant as the room's `leader_id`
- The current leader displays with a **gold crown badge** and "Room Leader" subtitle text
- If the leader is unassigned/moved out of the room, `leader_id` is automatically cleared
- Leader info visible at a glance: name, campus, and a subtle "Responsible for keys & room condition" note

### 4. Handler Logic

- `handleSetRoomLeader(roomId, registrantId)` — updates `camp_dorm_rooms.leader_id`
- `handleUnassign` — if the unassigned camper is the leader, also clears `leader_id`
- `handleMoveCamper` — same check when moving the leader out

### Summary

| Area | Change |
|------|--------|
| Migration | Add `leader_id` column to `camp_dorm_rooms` |
| `CampManagement.tsx` | Visual card redesign with gradient headers, progress bars, initial avatars; leader assign/display UI; update unassign/move to clear leader |

