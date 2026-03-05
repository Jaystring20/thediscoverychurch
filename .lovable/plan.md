

## Add Confirmation Dialogs for Coordinator Removal

### Changes to `src/components/admin/CampManagement.tsx`

1. **Import** `AlertDialog` components from `@/components/ui/alert-dialog`
2. **Add state** to track what's being deleted:
   - `deletingCoord: { id: string; name: string } | null`
   - `deletingPending: { id: string; email: string } | null`
3. **Update the two X button `onClick` handlers** (lines ~523 and ~534) to set state instead of calling delete directly
4. **Add two `AlertDialog` components** at the bottom:
   - One for active coordinators: "Remove [name]? This will revoke their Camp Dashboard access."
   - One for pending invitations: "Cancel invitation for [email]? This will remove the pending invitation."
   - Each has Cancel and Confirm (destructive) buttons; Confirm calls the existing `handleRemoveCoordinator` / `handleCancelPending` and clears state

One file, no backend changes.

