

## Add Notes Field to Reserved Rooms

The reserved rooms currently have a short `label` field (e.g., "Pastorate", "Guest Suite") but no space for longer notes explaining what/who the room is reserved for. We need to add a `notes` column and display an editable notes area on reserved room cards.

### Database Change

Add a `notes` text column to `camp_dorm_rooms`:

```sql
ALTER TABLE public.camp_dorm_rooms ADD COLUMN notes text;
```

### UI Changes in `CampManagement.tsx`

1. **Update the `DormRoom` interface** to include `notes: string | null`
2. **Add a notes textarea** below the reserve toggle + label section, visible only when `is_reserved` is true
   - Click-to-edit pattern (like the label field): shows the current notes as text, click to open a small textarea
   - Save on blur or Enter (Shift+Enter for newlines)
   - Placeholder: "Add notes about this reservation..."
3. **State variables**: `editingRoomNotes` (room id or null), `roomNotesValue` (string)
4. **Save handler**: updates `camp_dorm_rooms` set `notes = value` where `id = room.id`, then refreshes local state

### PrintableRoomRoster Update

Show the notes text under the room header for reserved rooms that have notes, so they appear on printed rosters too.

### Summary

| Area | Change |
|------|--------|
| Migration | Add `notes` text column to `camp_dorm_rooms` |
| `CampManagement.tsx` | Add editable notes textarea on reserved room cards, new state vars, save handler |
| `PrintableRoomRoster.tsx` | Display notes for reserved rooms |

