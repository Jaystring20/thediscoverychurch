

## Sync Camp Registrations to Google Sheets via Apps Script

### What changes

**Modify the `auto-assign-camper` edge function** to also POST registration data to the existing Google Apps Script URL after processing assignments. This is the ideal place because:
- It already has access to the full registrant data (fetched from `camp_registrants`)
- It runs server-side with the service role key
- The `GOOGLE_APPS_SCRIPT_URL` secret is already configured
- It mirrors the exact pattern used in `submit-event-registration`

### How it works

After the dorm and team assignments are completed, the edge function will:
1. Read the `GOOGLE_APPS_SCRIPT_URL` from environment variables
2. POST the registration data (name, email, phone, gender, campus, industry, expectations, dorm assignment, team assignment) to the Apps Script endpoint
3. If the POST fails, log the error but don't block the response (non-critical path)

### What you need on the Google side

Your existing Apps Script web app needs a `doPost(e)` handler that parses the incoming JSON and appends a row to your sheet. The payload will include:

```text
{
  name, email, phone, gender, campus_slug, industry,
  expectations, dorm_room, activity_team, receipt_url,
  registered_at (timestamp)
}
```

If your current Apps Script only handles event registration fields, you may need to update it to also handle camp registration fields (or create a separate sheet/tab).

### Technical details

- **File modified**: `supabase/functions/auto-assign-camper/index.ts`
- Add a `fetch()` call to `GOOGLE_APPS_SCRIPT_URL` after assignments, sending all registrant fields plus assignment results
- Wrapped in try/catch so sheet sync failure never blocks the registration response
- No new secrets needed -- `GOOGLE_APPS_SCRIPT_URL` is already configured
- Pattern matches the existing implementation in `submit-event-registration/index.ts` (lines 172-186)
