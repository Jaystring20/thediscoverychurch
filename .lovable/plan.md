

## Reorder Google Sheets Sync Payload

The current edge function sends fields in this order: `name, email, phone, gender, campus_slug, industry, expectations, dorm_room, activity_team, receipt_url, registered_at`

The Google Sheet expects columns in this order: **Timestamp, Email Address, First Name, Last Name, WhatsApp Number, Gender, Campus, Receipt File, Expectations**

### Changes needed (edge function only)

**File: `supabase/functions/auto-assign-camper/index.ts`**

Update the `sheetPayload` object to:
1. Split `registrant.name` into first name and last name
2. Reorder fields to match the Google Sheet column layout exactly:
   - `timestamp` → current date/time
   - `email` → registrant email
   - `first_name` → first word of name
   - `last_name` → remaining words of name
   - `whatsapp` → phone number
   - `gender` → gender
   - `campus` → campus_slug (formatted nicely)
   - `receipt_url` → uploaded receipt URL
   - `expectations` → expectations text

Also update the Apps Script `doPost` to read these fields in the matching order when calling `appendRow()`. The user will need to redeploy the Apps Script with the updated field names, or we can send an array instead of an object so the order is guaranteed.

**Recommended approach:** Send the payload as a JSON object with clearly named keys matching the sheet columns, and update the Apps Script `appendRow` call to use those keys in the correct order.

