

## Embed Google Form + Backend Integration

### Current Flow
- "Register Now" button opens Google Form in a new tab
- Separately, users scroll down to fill out the Camp Profile form
- Assignments (dorms, teams) are done manually by admins

### Proposed Flow
Replace the external link with an embedded Google Form iframe directly on the page, followed by a seamless transition to the Camp Profile step, which triggers auto-assignment.

### Implementation

**1. Embed Google Form as iframe**
- Replace the "Register Now" button (which opens externally) with a full embedded Google Form iframe in a new dedicated section
- Use the embeddable URL format: `https://docs.google.com/forms/d/e/1FAIpQLSeA8ie2ROOH0XO88QtBVKG245Ocb-wWzv8bP-JRwyZNeIdsCg/viewform?embedded=true`
- Style the iframe to fit the page design (responsive, full-width card)

**2. "I've Registered" transition button**
- Since we cannot detect Google Form submission from an iframe (cross-origin restriction), add a clear "I've Completed Registration -- Next Step" button below the iframe
- Clicking this scrolls the user down to the Camp Profile form section

**3. Auto-assign on Camp Profile submission**
- After the `CamperProfileForm` successfully inserts into `camp_registrants`, automatically trigger the dorm room and activity team assignment algorithms (the same logic currently in the admin dashboard)
- Create a backend function (`auto-assign-camper`) that:
  - Finds the best dorm room (matching gender, avoiding same-campus roommates, with available capacity)
  - Finds the best activity team (balanced for campus and gender)
  - Inserts into `camp_dorm_assignments` and `camp_activity_assignments`
- Show the camper their assignments immediately after submission (dorm room name, team name, industry group)

**4. Update page layout**
- Reorder sections: Hero -> Google Form (embedded) -> Camp Profile -> Lookup
- Update the bottom CTA to scroll to the embedded form instead of opening externally

### Technical Details

**Files to modify:**
- `src/pages/CampMeeting.tsx` -- embed iframe, add transition button, reorder sections
- `src/components/camp/CamperProfileForm.tsx` -- call auto-assign edge function after successful insert, display assignments in the success state

**New edge function:**
- `supabase/functions/auto-assign-camper/index.ts` -- receives registrant_id, runs dorm + team assignment algorithm server-side using service role key (bypasses RLS), returns assignment results

**Database changes:**
- Add RLS policy to allow anonymous INSERT into `camp_dorm_assignments` and `camp_activity_assignments` via the edge function (already handled by service role key, so no migration needed)

**No new tables needed** -- uses existing `camp_registrants`, `camp_dorm_rooms`, `camp_dorm_assignments`, `camp_activity_teams`, `camp_activity_assignments`.

