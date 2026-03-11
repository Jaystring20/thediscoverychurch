

## Delete & Edit Registrants from Admin Dashboard

### 1. Add Actions Column to Registrants Table

Add an "Actions" column (after Date) with two icon buttons per row:
- **Edit** (Pencil icon) -- opens an edit dialog
- **Delete** (Trash icon) -- opens a confirmation dialog

### 2. Delete Registrant (Cascading)

**Handler `handleDeleteRegistrant(id)`:**
1. Delete from `camp_dorm_assignments` where `registrant_id = id`
2. Delete from `camp_activity_assignments` where `registrant_id = id`
3. Delete from `camp_team_members` where matching name/branch (best-effort)
4. Delete from `camp_registrants` where `id = id`
5. Call `fetchAll()` to refresh all state
6. Show success toast

**Confirmation AlertDialog:** "Delete {name}? This removes them from their room and activity team. This cannot be undone."

### 3. Edit Registrant

**Edit Dialog** (using `Dialog` component) with a form pre-populated with the registrant's current data:
- Name (text input)
- Email (text input)
- Phone (text input)
- Gender (select: male/female)
- Campus (select from existing campuses)
- Industry (text input)
- Expectations (textarea)

**Handler `handleEditRegistrant`:**
- Updates `camp_registrants` with the edited fields
- If gender changed and they have a dorm assignment, warn that they may need to be moved (gender mismatch with room)
- Calls `fetchAll()` to refresh

### 4. State additions

```typescript
deletingRegistrant: { id: string; name: string } | null
editingRegistrant: CampRegistrant | null  // full registrant object for edit form
```

### Summary

| Area | Change |
|------|--------|
| `CampManagement.tsx` | Add Actions column with Edit/Delete buttons |
| `CampManagement.tsx` | Add delete confirmation AlertDialog + cascading delete handler |
| `CampManagement.tsx` | Add edit Dialog with form + update handler |

No database or RLS changes needed -- existing policies already allow admin/coordinator UPDATE and DELETE on all relevant tables.

