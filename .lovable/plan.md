

## Verify & Update Google Apps Script URL

The `GOOGLE_APPS_SCRIPT_URL` secret already exists but may point to an old or incorrect deployment URL. The user has provided two URLs:

1. **Library URL** (not usable for web requests): `https://script.google.com/macros/library/d/...`
2. **Deployed Web App URL** (correct one to use): `https://script.google.com/macros/s/AKfycby9x9f6Ujbu2gZuqwEGb-LVKxZE4SyKgfeNsMAi4S9MLebTEb6UUjP9vRz_9Eq17GiZ/exec`

### Plan

1. **Update the `GOOGLE_APPS_SCRIPT_URL` secret** to the correct deployed web app URL: `https://script.google.com/macros/s/AKfycby9x9f6Ujbu2gZuqwEGb-LVKxZE4SyKgfeNsMAi4S9MLebTEb6UUjP9vRz_9Eq17GiZ/exec`
2. **Redeploy the `auto-assign-camper` edge function** so it picks up the updated secret.
3. **Trigger a test sync** by invoking the function with an existing test registrant to confirm data appears in the Google Sheet.

No code changes needed — only a secret update and redeployment.

