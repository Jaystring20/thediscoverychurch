

## Sync Payment Receipts to Google Drive

### How It Works

The `auto-assign-camper` edge function already sends the `receipt_url` (a Supabase Storage URL) to your Google Apps Script. We can extend the Apps Script to:

1. **Receive the receipt URL** (already being sent)
2. **Fetch the file** from Supabase Storage
3. **Save it to your Google Drive folder** with a meaningful filename (e.g., `FirstName-LastName-receipt.jpg`)

### What Changes

**Google Apps Script (updated `doPost`)** — Add ~15 lines after the `appendRow` call:
- Use `UrlFetchApp.fetch(receipt_url)` to download the file from Supabase
- Use `DriveApp.getFolderById(folderId).createFile(blob)` to save it to your specific Drive folder
- Name the file using the registrant's name for easy identification
- Skip gracefully if no receipt URL is provided

**Supabase Edge Function** — One small change:
- Currently the `receipt_url` sent to the sheet is a relative path. We need to send the **full public/signed URL** so the Apps Script can actually fetch the file. Since `camp-receipts` is a private bucket, we'll generate a short-lived signed URL before sending.

**No new secrets needed** — The Apps Script runs under your Google account, which already has access to the Drive folder.

### Technical Notes

- The Google Drive folder ID extracted from your URL: `19bx0rG9SptRTz9c2Jm9xF8xTt1McJbjeg8J3OergEGiEk9h1rwh_vRPU-95oYyYC3zUJPHcB`
- Since `camp-receipts` is a **private** bucket, the edge function will generate a signed URL (valid ~60 minutes) for the Apps Script to download
- Files will be named like `John-Doe-receipt.png` for easy identification
- If the fetch or Drive upload fails, registration still succeeds (receipt sync is non-blocking)

### Updated Apps Script (you'll paste this)

```javascript
// After appendRow, add:
if (data.receipt_url) {
  try {
    var file = UrlFetchApp.fetch(data.receipt_url);
    var blob = file.getBlob();
    var fileName = (data.first_name || "Unknown") + "-" + (data.last_name || "") + "-receipt";
    blob.setName(fileName);
    var folder = DriveApp.getFolderById("19bx0rG9SptRTz9c2Jm9xF8xTt1McJbjeg8J3OergEGiEk9h1rwh_vRPU-95oYyYC3zUJPHcB");
    folder.createFile(blob);
  } catch (err) {
    Logger.log("Drive upload failed: " + err.message);
  }
}
```

### Edge Function Change

In `auto-assign-camper/index.ts`, replace the plain `receipt_url` with a signed URL:

```typescript
// Generate signed URL for the receipt (before building sheetPayload)
let signedReceiptUrl = "";
if (registrant.receipt_url) {
  const { data: signedData } = await supabase.storage
    .from("camp-receipts")
    .createSignedUrl(registrant.receipt_url, 3600);
  signedReceiptUrl = signedData?.signedUrl || "";
}
// Then use signedReceiptUrl in the payload
```

