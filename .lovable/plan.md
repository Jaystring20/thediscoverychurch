

## Plan: Fill Reserved Rooms & Add Pastorate/Regular Camper Stats

### 1. Database data operations (using insert tool)

**Step A: Update reserved room properties** — Set correct gender, labels, and names:

| Room | Update | 
|------|--------|
| `RSVP RING-ROAD` (45bcaf6d) | gender → family, label → "Pastorate" |
| `RSVP MARYLAND` (0487b086) | gender → family, label → "Pastorate" |
| `RSVP BODIJA` (fa22f673) | gender → family, label → "Pastorate - Pst Sam & Family" |
| `RSVP BODIJA 2` (58f23153) | gender → family, label → "Pastorate" |
| `RSVP AGO-IWOYE` (45379d60) | name → "RSVP AGO-IWOYE & UI", label → "Pastorate" |
| `RSVP U.I` (cbdd4ee0) | name → "SPECIAL GUEST", label → "Special Guest" |
| `RSVP U.I 2` (7984dcc4) | is_reserved → false, label → null (convert to regular male room) |

**Step B: Move pastorate campers from regular rooms to reserved rooms** — Delete their current dorm assignments (if any), then insert new ones:

| Reserved Room | Campers (registrant IDs) |
|---|---|
| RSVP RING-ROAD (family) | Akinpelu Olumayowa (7b8788ec), AKINPELU OMOLOLA (f5144bc3) |
| RSVP MARYLAND (family) | Elijah Samuel (22d8c8cb), Oluwamayowa Ayodele-samuel (d8280e12) |
| RSVP BODIJA 2 (family) | Fajinmi Adeyinka Olugbenga (933464d9), Damilola Fajinmi (d66d5535) |
| RSVP AGO-IWOYE & UI (male) | Oluwaseyi Akinbile (4b8e9762), Temitope Adekanmi (e5123411), Oluwaseyi Jibodu (d2e9fa60), Atiku Samuel Imisioluwa (a16d9b84) |
| RSVP BODIJA | Empty (reserved for Pst Sam & Family) |
| SPECIAL GUEST | Empty (reserved for Pst Dotun Oyawoye) |

**Step C: Fill remaining unassigned regular campers into regular rooms with space:**

Current rooms with space:
- HOUSE OF ABRAHAM (male, 1 spot)
- RSVP RING-ROAD 2 (male, 4 spots) — regular
- RSVP AGO-IWOYE 2 (female, 4 spots) — regular
- RSVP U.I 2 (male, 4 spots) — converting to regular

Remaining unassigned after pastorate extraction:
- **Male (8)**: Adeoluwa Adedeji, Adeyanju Temitayo, Ayomikun Oso, Emmanuel Dada, Julius Tolulope Eniola, Ninedeys Alex AMBLESSED, Ninedeys Alex Meyenneabasi, Ogundare Stephen Busayo, PEACE ADEGBOYE, Temiloluwa — 10 males, 9 spots available
- **Female (11)**: Abolaji Ige, Adeyinka Toluwalope Esther, AMOO blessing, Doyinsola Ogunwusi, Folakemi Komolafe, Idahosa Aanuoluwapo, Ifeoluwa Fadulu, Komolafe heritage, Olowookere Kemi Rachael, Osisanya Mary, Peace brown, Tolulope Akinjinmi — 12 females (minus Damilola Fajinmi who moves to reserved = 11), 4 spots available

Some campers will remain unassigned if there aren't enough regular room spots. The system will fill what it can.

### 2. UI change: Separate pastorate in dashboard stats

**File: `src/components/admin/CampManagement.tsx` (lines ~1042-1072)**

Update the Summary Stats Bar to show:
- **Total Campers** (all registrants)
- **Regular Campers** (those NOT assigned to reserved rooms)
- **Pastorate / Reserved** (those assigned to reserved rooms)
- **Reserved Rooms** (count)
- **Male Unassigned** / **Female Unassigned** (remaining)

This replaces the current 6-card stat grid with a more informative breakdown that clearly separates pastorate from regular campers.

### Summary

| Type | What |
|------|------|
| Data updates | 7 room property changes |
| Data deletes | Remove existing assignments for 10 pastorate campers |
| Data inserts | 10 new reserved-room assignments + fill ~13 regular campers into available spots |
| Code change | Update stats bar in CampManagement.tsx to separate pastorate vs regular counts |

