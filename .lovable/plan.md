

## Add Dorm Room, Activity Team & Industry to Google Sheet Sync

### Change

**File: `supabase/functions/auto-assign-camper/index.ts`**

Add three fields to the `sheetPayload` object after `expectations`:
- `dorm_room: dormRoomName || ""`
- `activity_team: activityTeamName || ""`
- `industry: registrant.industry || ""`

### Apps Script Update

The user will need to update their `doPost` `appendRow` call to include the three new columns:

```javascript
sheet.appendRow([
  data.timestamp, data.email, data.first_name, data.last_name,
  data.whatsapp, data.gender, data.campus, data.receipt_url,
  data.expectations, data.dorm_room, data.activity_team, data.industry
]);
```

Then create a **New deployment** and provide the updated URL.

