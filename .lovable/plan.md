

## Make Reserved Room Badge Show Custom Label

Currently, reserved rooms always display a static "Reserved" badge. This change will make the badge display the room's custom label (e.g., "Pastorate", "Guest Suite", "Family Room") when one is set, and fall back to "Reserved" only when no label exists.

### Change in `src/components/admin/CampManagement.tsx`

**Line ~1239** — Update the reserved badge to use `room.label` when available:

```tsx
// Before:
{room.is_reserved && <Badge className="...">Reserved</Badge>}

// After:
{room.is_reserved && <Badge className="...">
  {room.label || "Reserved"}
</Badge>}
```

Single line change. The label is already editable via the inline edit UI below the room header, so admins just need to set a label and it will appear as the badge text.

