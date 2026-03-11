

## Search for Registrants + Prevent Duplicate Registrations

### 1. Search/Filter for Camp Registrants (Admin Dashboard)

**File:** `src/components/admin/CampManagement.tsx`

- Add a `registrantSearch` state variable
- Add a search `Input` with a Search icon above the registrants table
- Filter the displayed registrants by matching name, email, or phone against the search term (case-insensitive)
- This filters the already-fetched list client-side for instant results

### 2. Prevent Duplicate Registrations

**File:** `src/components/camp/CampRegistrationForm.tsx`

Before inserting a new registrant, query `camp_registrants` by email (lowercase-trimmed). If a match is found, show a toast: "You have already registered for camp! Check your assignments using the lookup tool below." and stop submission.

**File:** `src/components/camp/CamperProfileForm.tsx`

Same duplicate check before insert -- query by email, show toast if already exists.

### Summary

| Area | Change |
|------|--------|
| `CampManagement.tsx` | Add search input that filters registrants by name/email/phone |
| `CampRegistrationForm.tsx` | Check for existing email before insert, show "already registered" message |
| `CamperProfileForm.tsx` | Same duplicate email check before insert |

No database changes needed -- the SELECT policy on `camp_registrants` already allows public reads.

