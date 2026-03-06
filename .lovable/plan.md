

## Editable Room Names + Auto-Redirect for Camp Coordinators

### 1. Editable room names in `CampManagement.tsx`

Make the room name (`CardTitle`) clickable to enter inline edit mode, similar to the existing label editing pattern:

- Add state: `editingRoomName: string | null` and `roomNameValue: string`
- Replace the static `<CardTitle>{room.name}</CardTitle>` (line 940) with a click-to-edit pattern:
  - Default: room name displayed as a clickable button with a small pencil icon on hover
  - Editing: inline `<Input>` with a check button, Enter to save
- Handler `handleSaveRoomName(roomId)` updates `camp_dorm_rooms` set `name = roomNameValue` where `id = roomId`, then refreshes data

### 2. Auto-redirect coordinators to Camp Dashboard after sign-in

In `src/pages/Auth.tsx`, update the `useEffect` that runs when `user` changes (line 67-71):

- After detecting `user` is set, check if they have the `camp_coordinator` role via `supabase.rpc('has_role', ...)`
- If they are a coordinator (but not a full admin), redirect to `/admin` instead of `/`
- Full admins also redirect to `/admin`
- Regular users continue to `/` as before

This ensures that when a pending coordinator signs up and their role is auto-assigned, they land directly on the admin dashboard with the Camp tab.

### Files changed

| File | Change |
|------|--------|
| `CampManagement.tsx` | Add inline room name editing (state + UI + handler) |
| `Auth.tsx` | Role check on login → redirect coordinators/admins to `/admin` |

No backend changes needed.

