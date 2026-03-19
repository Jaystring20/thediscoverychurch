

## Fix: Leader Row Contrast in Room Roster

### Problem
The leader-highlighted rows use `bg-amber-50` (very light yellow) but the text inherits the dark theme's white/light text color. This makes leader names invisible — white text on a near-white background. The Crown/Leader badge also uses `text-amber-700` which may not show well.

### Solution — `PrintableRoomRoster.tsx`

1. **Leader row**: Change `bg-amber-50` to `bg-amber-500/15` (works in both dark and light themes) and add explicit dark-safe text with `text-foreground`
2. **Leader badge**: Change `text-amber-700` to `text-amber-500` for better visibility in dark mode, keep `print:text-black` for print
3. **Leader name**: Add bold styling to make the leader stand out further

### File
`src/components/admin/PrintableRoomRoster.tsx` — ~3 line changes on the leader row classes and badge classes.

