

## Plan: Allow Admin Email to Bypass Duplicate Registration Check

**What**: Add an exception for `thediscoverymaryland@gmail.com` so it can be used repeatedly to register multiple campers without being blocked by the duplicate email check.

**Changes (2 files)**:

1. **`src/components/camp/CampRegistrationForm.tsx`** (~line 181): Wrap the duplicate check block so it only triggers if the email is NOT `thediscoverymaryland@gmail.com`.

2. **`src/components/camp/CamperProfileForm.tsx`** (~line 148): Same change — skip the duplicate check for the admin email.

Both changes follow this pattern:
```typescript
const ADMIN_BYPASS_EMAIL = "thediscoverymaryland@gmail.com";

if (existing && email.trim().toLowerCase() !== ADMIN_BYPASS_EMAIL) {
  // show "already registered" toast
}
```

This is a minimal, targeted change. The admin email will still be stored in the database for each registrant — it just won't be blocked on subsequent uses.

