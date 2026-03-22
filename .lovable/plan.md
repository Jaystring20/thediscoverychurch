

## Camp Meeting Feedback Form with QR Code

### Overview
Create a full feedback form accessible both on the Camp Meeting page and at a dedicated `/camp-feedback` route. Include a generated QR code that links to the feedback page for easy scanning.

### Database — New `camp_feedback` table
```sql
CREATE TABLE camp_feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  registrant_id uuid REFERENCES camp_registrants(id) ON DELETE CASCADE,
  overall_rating integer NOT NULL CHECK (overall_rating BETWEEN 1 AND 5),
  accommodation_rating integer CHECK (accommodation_rating BETWEEN 1 AND 5),
  food_rating integer CHECK (food_rating BETWEEN 1 AND 5),
  sessions_rating integer CHECK (sessions_rating BETWEEN 1 AND 5),
  activities_rating integer CHECK (activities_rating BETWEEN 1 AND 5),
  would_attend_again text, -- 'yes', 'maybe', 'no'
  favorite_part text,
  improvements text,
  additional_comments text,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE camp_feedback ENABLE ROW LEVEL SECURITY;
-- Anyone can submit (email-verified campers, no auth required)
CREATE POLICY "Anyone can submit feedback" ON camp_feedback FOR INSERT WITH CHECK (true);
-- Admins can view all
CREATE POLICY "Admins can view feedback" ON camp_feedback FOR SELECT USING (has_role(auth.uid(), 'admin'));
-- Prevent duplicate: unique on registrant_id
ALTER TABLE camp_feedback ADD CONSTRAINT unique_feedback_per_registrant UNIQUE (registrant_id);
```

### New Files

**1. `src/pages/CampFeedback.tsx`** — Dedicated feedback page
- Email lookup (same pattern as CamperLookup) to verify they're a registered camper
- Once verified, show the feedback form:
  - 5 star-rating fields (overall, accommodation, food, sessions, activities) using interactive star icons
  - "Would you attend again?" — radio group (Yes / Maybe / No)
  - "What was your favorite part?" — textarea
  - "What could be improved?" — textarea
  - "Any additional comments?" — textarea
- On submit: insert into `camp_feedback` with the registrant's ID
- Show success state after submission
- If already submitted, show "You've already submitted feedback" message

**2. `src/components/camp/CampFeedbackForm.tsx`** — Reusable feedback form component
- Used by both the dedicated page and the Camp Meeting page section
- Star rating component built with Lucide `Star` icons
- Form validation with react-hook-form

### Modified Files

**3. `src/pages/CampMeeting.tsx`** — Add "Give Feedback" section
- New section after the existing content with a card containing:
  - "Share Your Feedback" heading
  - Brief description
  - Embedded `CampFeedbackForm` component
  - QR code image that links to `/camp-feedback`

**4. `src/components/AnimatedRoutes.tsx`** — Add `/camp-feedback` route

### QR Code
- Use the `qrcode.react` npm package to generate a QR code pointing to `https://thediscoverychurch.lovable.app/camp-feedback`
- Display the QR code on both the Camp Meeting page feedback section and the dedicated feedback page
- Styled with a border and "Scan to give feedback" label

### Admin Dashboard — Feedback Tab
**5. `src/components/admin/CampManagement.tsx`** — Add "Feedback" sub-tab
- Summary stats: total responses, average ratings (with bar chart visual)
- "Would attend again" breakdown (Yes/Maybe/No percentages)
- Scrollable list of individual responses showing name, ratings, and comments
- Print button for the feedback summary

### Summary
- 1 migration (new table)
- 2 new files (page + form component)
- 3 modified files (routes, camp meeting page, admin dashboard)
- 1 new npm package (`qrcode.react`)

