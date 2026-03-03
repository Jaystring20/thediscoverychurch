

## Fix Google Sheets Sync — Redirect Handling

### Problem
Google Apps Script web apps respond to POSTs with a 302 redirect. Deno's `fetch` follows it automatically but converts the request to a GET (per HTTP spec), which loses the body. The script only defines `doPost`, so the redirected GET hits `doGet` (which doesn't exist) and fails silently.

### Solution
Update the Google Sheets fetch call in `supabase/functions/auto-assign-camper/index.ts` (lines 158-163) to use `redirect: "manual"`, then manually follow the redirect with a new POST.

### Change (single file)

**`supabase/functions/auto-assign-camper/index.ts`** — replace the `fetch` call at line 158:

```typescript
// Use redirect: "manual" to prevent POST→GET downgrade
let sheetRes = await fetch(googleScriptUrl, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(sheetPayload),
  redirect: "manual",
});

// Follow redirect manually, preserving POST method and body
if (sheetRes.status === 302 || sheetRes.status === 301 || sheetRes.status === 307) {
  const redirectUrl = sheetRes.headers.get("location");
  if (redirectUrl) {
    sheetRes = await fetch(redirectUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(sheetPayload),
    });
  }
}
```

No other file changes needed. After deploying, the sync will correctly POST the registration payload to the Apps Script endpoint.

