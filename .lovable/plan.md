

## Send Camp Registration Confirmation Email

Currently, after a camper registers and gets assigned a dorm room and activity team, no email is sent to them. The data only goes to Google Sheets and the UI success screen.

### What to build

Add a confirmation email step to the `auto-assign-camper` edge function that fires after assignments are made, using Resend (already configured via `RESEND_API_KEY`).

### Changes

**1. Update `supabase/functions/auto-assign-camper/index.ts`**

After the Google Sheets sync block (line ~166), add a Resend email send step:

- Import Resend from `https://esm.sh/resend@2.0.0`
- Build an HTML email template containing:
  - Camper's name, campus, gender
  - Dorm room assignment (or "Pending" if none)
  - Activity team assignment (or "Pending" if none)
  - Industry group
  - Camp details (March 20-22, Faith Foundation, Ibadan)
  - A link to the camp meeting page for the lookup tool
- Send from `The Discovery Church <admin@thediscoverylagos.org>` (matching existing email setup)
- Wrap in try/catch so email failure doesn't break registration
- Log success/failure

**2. Email template design**

- Branded header with camp name "ADVANCE Camp Meeting 2026"
- Assignment cards showing Dorm Room, Activity Team, and Industry Group
- Camp logistics reminder (dates, venue, fee)
- "Check your assignments" link to `/camp-meeting` lookup tool
- Footer matching existing Discovery Church email style

### No database changes needed

The `RESEND_API_KEY` secret is already configured. No new tables or columns required.

