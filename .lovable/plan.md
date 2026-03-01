

# Camp Meeting: Three-Tier Grouping System + Admin Dashboard

## Overview

Build three independent grouping systems for the ADVANCE Camp Meeting, plus an admin dashboard to manage all assignments. The Google Form stays for main registration; a new in-app "Camper Profile" form captures the extra data needed for grouping.

## The Three Systems

### 1. Dorm Room Assignment (Gender-Specific, Cross-Campus)
- Gender-separated: male rooms and female rooms handled independently
- No two people from the same campus in the same room
- Room capacity is configurable (admin sets room structures once hostel info is available)
- Admin triggers assignment algorithm from the dashboard

### 2. Activity Teams (7 Mixed-Gender Groups)
- Replace current 12 teams with 7 activity teams
- Mixed male and female, cross-campus diversity
- Used for fun activities, huddles/bible studies, team challenges
- Algorithm balances gender and campus representation per team

### 3. Industry/Niche Groups
- Auto-grouped by the industry/niche each camper selects
- For networking sessions where people in the same field connect
- No algorithm needed -- simple grouping by industry value

---

## What Gets Built

### A. New Database Tables

**`camp_registrants`** -- Central camper profile (linked to in-app form)
- `id`, `name`, `email`, `phone`, `gender` (male/female), `campus_slug`, `branch_id`, `industry`, `created_at`
- RLS: anyone can insert (public form), only admins can read/update

**`camp_dorm_rooms`** -- Room inventory
- `id`, `name` (e.g. "Male Room 1"), `gender` (male/female), `capacity`, `created_at`
- RLS: public read, admin insert/update/delete

**`camp_dorm_assignments`** -- Who is in which room
- `id`, `registrant_id` (FK to camp_registrants), `room_id` (FK to camp_dorm_rooms), `created_at`
- RLS: public read (so campers can see their room), admin insert/update/delete

**`camp_activity_teams`** -- The 7 activity groups
- `id`, `name`, `created_at`
- RLS: public read, admin manage

**`camp_activity_assignments`** -- Who is on which activity team
- `id`, `registrant_id`, `team_id` (FK to camp_activity_teams), `created_at`
- RLS: public read, admin manage

### B. Camper Profile Form (on /camp-meeting page)

Replace the current "Join Your Team" section with a "Complete Your Camp Profile" form:
- Fields: Full Name, Email, Phone, Gender (Male/Female), Campus (dropdown), Industry/Niche (dropdown with options like Technology, Finance, Education, Healthcare, Creative Arts, Law, Engineering, Agriculture, Ministry, Other)
- On submit: inserts into `camp_registrants`
- After submission: shows a confirmation card with their details and a note that team/room assignments will be announced

### C. Admin Dashboard -- Camp Management Tab

Add a new "Camp" tab to the existing Admin Dashboard (`/admin`) with sub-sections:

**Registrants Overview**
- Table of all camp registrants with filters (gender, campus, industry)
- Export to CSV option

**Dorm Room Management**
- Add/edit rooms (name, gender, capacity)
- "Auto-Assign Rooms" button that runs the algorithm:
  1. Separate registrants by gender
  2. For each gender: sort rooms by capacity, sort registrants by campus
  3. Round-robin assign ensuring no two same-campus people in same room
  4. Show conflicts if impossible (e.g., too many from one campus for available rooms)
- Manual override: drag/reassign individuals
- View current assignments per room

**Activity Teams Management**
- Pre-seed 7 teams (can rename)
- "Auto-Assign Teams" button:
  1. Pool all registrants regardless of gender
  2. Sort by campus, then alternate gender
  3. Round-robin into 7 teams for balanced campus + gender distribution
- View current team rosters

**Industry Groups View**
- Auto-generated grouping: list registrants grouped by industry
- Shows count per industry
- No assignment needed -- just a read view

### D. Camper Lookup (on /camp-meeting page)

After assignments are made, campers can enter their email to look up:
- Their dorm room and roommates
- Their activity team and teammates
- Their industry group peers

---

## Technical Details

### Files to Create
- `src/components/admin/CampManagement.tsx` -- Admin tab with sub-sections for registrants, dorms, teams, industry
- `src/components/camp/CamperProfileForm.tsx` -- The in-app profile form
- `src/components/camp/CamperLookup.tsx` -- Email-based lookup for assignments

### Files to Modify
- `src/pages/CampMeeting.tsx` -- Replace "Join Your Team" section with CamperProfileForm + CamperLookup
- `src/pages/AdminDashboard.tsx` -- Add "Camp" tab pointing to CampManagement

### Database Migration
- Create 5 new tables with RLS policies
- Seed 7 activity teams
- Existing `camp_teams` and `camp_team_members` tables remain untouched (no data loss)

### Assignment Algorithms (run client-side in admin dashboard)

**Dorm Algorithm:**
```text
1. Filter registrants by gender matching room gender
2. Group registrants by campus
3. Create a round-robin queue cycling through campuses
4. For each room: pull one person from each campus in rotation until room is full
5. Skip if adding would create a same-campus pair (move to next campus)
```

**Activity Team Algorithm:**
```text
1. Separate all registrants into male/female lists
2. Sort each list by campus for even distribution
3. Interleave male/female into a single queue
4. Deal out round-robin into 7 teams
```

