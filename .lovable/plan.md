

# Integrate Updated ADVANCE Camp Meeting Manual

## Summary
Replace the existing camp manual PDF with the newly uploaded version and ensure it is properly linked on the Camp Meeting page.

## Changes

### 1. Copy the uploaded PDF to the project
Copy `user-uploads://2026_ADVANCE_CAMP_MEETING_MANUAL_compressed_1-2.pdf` to `public/downloads/advance-camp-manual.pdf`, replacing the existing file.

### 2. No code changes needed
The Camp Meeting page already references `/downloads/advance-camp-manual.pdf` for the download button, so the new file will be served automatically once copied into place.

## Technical Details
- **File destination**: `public/downloads/advance-camp-manual.pdf` (overwrites existing)
- **Existing reference** in `src/pages/CampMeeting.tsx` (line 487):
  ```html
  <a href="/downloads/advance-camp-manual.pdf" download>
  ```
- No routing, component, or database changes required.

