

# ADVANCE Camp Meeting 2026 - Info Page with Team Grouping

## Overview
Create a new `/camp-meeting` page for The Discovery Global's "ADVANCE" Camp Meeting 2026 (March 20-22, Faith Foundation, Ibadan). This is an info page with external Google Form registration and an on-page team selector that groups people from different campuses into mixed teams for maximum cross-campus integration.

## Page Sections

### 1. Hero Section
- Flier image (from the uploaded WhatsApp image) with the ADVANCE branding
- Event badge: "The Discovery Global | Camp Meeting 2026"
- Title: "ADVANCE" with subtitle "Camp Meeting 2026"
- Date: Friday 20th - Sunday 22nd March 2026
- Venue: Faith Foundation, Ibadan
- Reg Fee: N10,000
- Countdown timer (reuse existing CountdownTimer component)
- CTA button linking to external Google Form registration

### 2. Theme Overview
- "The Joshua Generation" theme from the manual
- Key highlights: Identity Verification (Moses Gen vs Joshua Gen table), The Mandate, R.E.F.I.R.E. framework
- Kept high-level with compelling copy drawn from the manual content

### 3. What to Expect
- 3-day breakdown: Friday (arrival/opening), Saturday (main sessions), Sunday (closing/commissioning)
- Glass cards with icons for Worship, Word, Networking, Team Activities

### 4. Camp Manual Download
- Card with PDF download button linking to the manual placed in `public/downloads/`

### 5. Team Grouping Section (Interactive)
- Purpose: Mix people from different campuses into integrated teams
- How it works:
  - User selects their campus/branch from the 6 branches (Lagos, UI, Bodija, Ring Road, Ago-Iwoye, Ekiti)
  - Enters their name
  - Clicks "Join a Team"
  - Backend assigns them to a mixed team ensuring cross-campus diversity
  - Shows their assigned team name/number and teammates
- This data is stored in a new `camp_teams` and `camp_team_members` database tables

### 6. Registration CTA
- Final section with Google Form link button and key details recap

## Technical Details

### New Files
- `src/pages/CampMeeting.tsx` - Main page component (follows Anniversary.tsx patterns: animated orbs, glass cards, discovery-pattern overlay, framer-motion animations)
- Copy flier image to `src/assets/advance-camp-flier.jpg`
- Copy PDF manual to `public/downloads/advance-camp-manual.pdf`

### Database Migration
Two new tables:

```text
camp_teams
  - id (uuid, PK)
  - name (text) -- e.g. "Team Alpha", "Team Beta"
  - max_members (int, default 8)
  - created_at (timestamptz)

camp_team_members  
  - id (uuid, PK)
  - team_id (uuid, FK -> camp_teams)
  - name (text)
  - branch_id (uuid, FK -> branches)
  - created_at (timestamptz)
```

RLS: Public SELECT on both tables, public INSERT on `camp_team_members` (anyone can join), admin-only for camp_teams management.

### Team Assignment Logic
- When a user submits (name + branch), query existing teams
- Find the team with fewest members from the user's same branch (to maximize diversity)
- Assign to the team that has the least representation from their branch
- If all teams are full, create overflow or show "teams full" message
- Teams are pre-seeded via database insert (e.g., 10-15 teams)

### Routing
- Add `/camp-meeting` route to `AnimatedRoutes.tsx`

### Registration Link
- A placeholder Google Form URL that you can update later (stored as a constant in the component)

### Design
- Purple-based palette consistent with Discovery brand
- Athletic/running energy inspired by the flier aesthetic
- Animated orbs, floating particles, glassmorphism cards (matching Anniversary page patterns)
- Mobile-responsive throughout
