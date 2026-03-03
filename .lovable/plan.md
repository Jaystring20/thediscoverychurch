

## Update Google Apps Script URL

The new Apps Script deployment URL needs to be saved as the `GOOGLE_APPS_SCRIPT_URL` secret so the `auto-assign-camper` edge function sends data to the updated script.

### Steps
1. Update the `GOOGLE_APPS_SCRIPT_URL` secret with the new URL
2. Test by invoking the edge function to confirm data syncs with all 12 columns

No code changes needed — just a secret update.

