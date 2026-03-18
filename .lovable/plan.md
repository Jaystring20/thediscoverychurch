

## Plan: Separate Reserved Rooms & Enable Manual Assignment Into Them

### What changes

**1. Sort rooms: reserved rooms displayed separately, after regular rooms**

In the Dorms tab grid, rooms will be sorted so that:
- Regular (non-reserved) rooms appear first, grouped by gender
- Reserved rooms appear in a visually distinct section below with a "Reserved / Pastorate Rooms" heading separator

**2. Ensure manual assignment works for reserved rooms**

Currently, the "Assign" dropdown in the unassigned campers section already includes reserved rooms (line 1105 filters only by gender and capacity, not by `is_reserved`). Similarly, the "Move" camper flow already lists all rooms. So manual assignment into reserved rooms already works.

The main change is **visual separation** — splitting the room grid into two sections.

### File: `src/components/admin/CampManagement.tsx`

**Change the room grid (around line 1133-1148):**
- Split `dormRooms` into two lists after filtering by search: `regularRooms` (non-reserved) and `reservedRooms` (reserved)
- Render regular rooms grid first
- Add a separator heading: "Reserved Rooms" with an amber accent
- Render reserved rooms grid second

This keeps all existing functionality (reserve toggle, manual assign, move, unassign) intact while making reserved pastor rooms visually separated and easy to find for manual placement.

