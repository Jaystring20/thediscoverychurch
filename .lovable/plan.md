

## Replace Google Form with a Unified Native Registration Form

Merge the current two-step flow (Google Form iframe + Camp Profile form) into a single, clean native form. This eliminates the Google sign-in barrier and removes duplication.

### What changes

**1. Create a storage bucket for payment receipts**
- Create a `camp-receipts` storage bucket (public: false, so receipts are private)
- Add RLS policy allowing anyone to upload (INSERT) but only admins to read (SELECT)

**2. Build a new `CampRegistrationForm` component**
- New file: `src/components/camp/CampRegistrationForm.tsx`
- Uses `react-hook-form` + `zod` validation (same pattern as `EventRegistrationForm`)
- Fields:
  - Full Name (required)
  - Email (required)
  - Phone (optional)
  - Gender (required, select: Male/Female)
  - Campus (required, select from existing campus list)
  - Industry/Niche (optional, select from existing industry list)
  - Expectations for camp (optional, textarea)
  - Payment Receipt upload (required, file input accepting images and PDFs, max 5MB)
- On submit:
  1. Upload the receipt file to the `camp-receipts` storage bucket
  2. Insert into `camp_registrants` table (add new columns for `expectations` and `receipt_url`)
  3. Call the `auto-assign-camper` edge function
  4. Show a success state with assignments (reuse the existing `SuccessState` pattern from `CamperProfileForm`)

**3. Add columns to `camp_registrants` table**
- `expectations` (text, nullable) -- what the camper expects from camp
- `receipt_url` (text, nullable) -- URL of the uploaded payment receipt in storage

**4. Update `CampMeeting.tsx`**
- Remove the entire Google Form iframe section (Step 1)
- Remove the separate Camp Profile section (Step 2)
- Replace with a single registration section using the new `CampRegistrationForm`
- Remove the "I've Completed Registration -- Next Step" button
- Keep the `CamperLookup` component below the form for returning campers
- Clean up unused state (`iframeLoaded`) and imports (`Info`, `Skeleton`)

**5. Keep existing functionality intact**
- The `auto-assign-camper` edge function continues to work as-is
- The `CamperLookup` tool stays for campers to check their assignments later
- The bottom CTA section updates to scroll to the single registration section

### Technical details

```text
Before:
  Step 1: Google Form (iframe) --> Google Drive
  Step 2: CamperProfileForm --> camp_registrants + auto-assign

After:
  Single Form: CampRegistrationForm --> camp-receipts bucket + camp_registrants + auto-assign
```

- Receipt files stored at path: `receipts/{timestamp}_{sanitized_filename}`
- File validation: accept `.jpg, .jpeg, .png, .pdf` up to 5MB
- The form does NOT require user authentication (matches current public registration flow)
- Storage RLS: anonymous uploads allowed, only admins can view/download receipts

### Files affected
- **New**: `src/components/camp/CampRegistrationForm.tsx`
- **Modified**: `src/pages/CampMeeting.tsx` (remove iframe + old profile section, add new form)
- **Migration**: Add `expectations` and `receipt_url` columns to `camp_registrants`; create `camp-receipts` storage bucket with RLS
- **Potentially removable**: `src/components/camp/CamperProfileForm.tsx` (no longer needed once merged)

