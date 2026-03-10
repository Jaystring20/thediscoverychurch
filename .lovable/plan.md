

## Reduce to 25 Rooms + Enforce Strict No-Same-Campus Rule

### Current state
- 36 rooms (18 Male + 18 Female), all capacity 4
- Largest campus group: Ring-road with 12 males, 11 females
- Client-side auto-assign has a "relaxed fallback" (lines 522-532) that ignores the no-same-campus rule when rooms aren't full
- Server-side `auto-assign-camper` uses scoring (prefers fewer same-campus) but doesn't hard-block

### Data changes (via insert tool)

1. **Delete all current dorm assignments** (they'll be re-assigned after)
2. **Delete rooms 14-18 for both genders** (remove 10 rooms total, leaving 13 Male + 13 Female = 26 rooms, but we want exactly 25 — so we'll do 13 Male + 12 Female = 25, since males have a larger max-campus group of 12)

Actually, to keep it simple and symmetric: **keep 13 Male + 12 Female = 25 rooms**. This gives enough rooms for the 12-male Ring-road group (each in a separate room) plus headroom, and 12 female rooms handles the 11-female Ring-road group.

### Code changes

**`CampManagement.tsx`** — Remove the relaxed fallback (lines 522-532). If a camper can't be placed without violating the no-same-campus rule, they stay unassigned for manual placement.

**`auto-assign-camper/index.ts`** — Change the scoring logic to a hard filter: skip any room that already has an occupant with the same `campus_slug` as the new registrant. Currently it uses `sameCampusCount * 1000` as a scoring penalty; instead, add `if (sameCampusCount > 0) continue;` to completely exclude the room.

### Summary

| Area | Change |
|------|--------|
| Database data | Delete assignments, delete Male Rooms 14-18 and Female Rooms 13-18 |
| `CampManagement.tsx` | Remove relaxed fallback (lines 522-532) |
| `auto-assign-camper/index.ts` | Hard-filter rooms with same-campus occupants |

After implementation, you can re-run auto-assign from the dashboard to redistribute all campers across the 25 rooms with strict campus separation.

