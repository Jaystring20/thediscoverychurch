

## Updated Google Apps Script

Here is your complete script with the Drive upload added after `appendRow`. Replace your entire `doPost` function with this, then redeploy:

```javascript
function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);

    var ss = SpreadsheetApp.openById("1zlBYawNP7m6RbztwMO0_-VX-f1WBZnL01OB9t7sk6-8");
    var sheet = ss.getSheetByName("Registrations");

    if (!sheet) {
      sheet = ss.getSheets()[0];
    }

    sheet.appendRow([
      data.timestamp || "",
      data.email || "",
      data.first_name || "",
      data.last_name || "",
      data.whatsapp || "",
      data.gender || "",
      data.campus || "",
      data.receipt_url || "",
      data.expectations || "",
      data.dorm_room || "",
      data.activity_team || "",
      data.industry || ""
    ]);

    // --- Sync receipt to Google Drive ---
    if (data.receipt_url) {
      try {
        var file = UrlFetchApp.fetch(data.receipt_url);
        var blob = file.getBlob();
        var fileName = (data.first_name || "Unknown") + "-" + (data.last_name || "") + "-receipt";
        blob.setName(fileName);
        var folder = DriveApp.getFolderById("19bx0rG9SptRTz9c2Jm9xF8xTt1McJbjeg8J3OergEGiEk9h1rwh_vRPU-95oYyYC3zUJPHcB");
        folder.createFile(blob);
      } catch (driveErr) {
        Logger.log("Drive upload failed: " + driveErr.message);
      }
    }

    return ContentService
      .createTextOutput(JSON.stringify({ status: "success" }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: "error", message: err.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
```

### What's new
The block between `// --- Sync receipt to Google Drive ---` and the closing `catch` is the only addition. It:
1. Downloads the receipt file using the signed URL sent from the edge function
2. Saves it to your Google Drive folder with the filename `FirstName-LastName-receipt`
3. If the download or upload fails, it logs the error but the registration still succeeds

### To deploy
1. Paste this into your Apps Script editor (replacing the old code)
2. Click **Deploy → Manage deployments → Edit (pencil icon) → Version: New version → Deploy**
3. Copy the new URL and share it here so I can update the secret

