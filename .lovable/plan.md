

## Seed 19 Google Form Registrants + Profile Completion Flow

### What we're doing

1. **Create a `seed-form-registrants` edge function** that inserts the 19 early Google Form registrants into `camp_registrants`, then runs the auto-assign logic (dorm room + activity team) for each one inline — same algorithm as `auto-assign-camper`.

2. **Update `CamperLookup`** so when a registrant is found but has missing fields (no industry, no phone, etc.), a "Complete Your Profile" form appears letting them fill in the gaps. On submit, it updates their `camp_registrants` record and re-runs auto-assign if they were missing assignments.

### 1. Edge Function: `supabase/functions/seed-form-registrants/index.ts`

- Hardcode the 19 registrants extracted from the spreadsheet (name, email, phone, gender, campus_slug mapped to system slugs, expectations, receipt URLs as Google Drive links)
- For each registrant:
  - Check if email already exists in `camp_registrants` → skip if so
  - Insert into `camp_registrants`
  - Call the existing `auto-assign-camper` function via internal fetch to assign dorm + team
- Return summary of inserted vs skipped

Campus mapping from Google Form values:
- "Lagos" → `lagos`
- "UI" → `ui`  
- "Ring Road" → `ring-road`
- "Ago Iwoye" → `ago-iwoye`
- "Bodija" → `bodija`

Gender normalization: "F"/"female" → "female", "M"/"male" → "male"

Note: These 19 registrants don't have industry selected — they'll get dorm + team assignments but industry will be null until they complete their profile.

### 2. Update `CamperLookup.tsx` — Profile Completion

When the lookup finds a registrant with missing fields (industry is null, phone is empty, etc.):

- Show a "Complete Your Profile" section below their assignments
- Fields: industry (select from existing INDUSTRIES list), phone (if missing)
- On submit: update `camp_registrants` record, then invoke `auto-assign-camper` to ensure assignments are up to date
- Show success toast and refresh the lookup results

### 3. Config

Add to `supabase/config.toml`:
```toml
[functions.seed-form-registrants]
verify_jwt = false
```

### Files changed

| File | Change |
|------|--------|
| `supabase/functions/seed-form-registrants/index.ts` | New edge function with hardcoded 19 registrants, insert + auto-assign |
| `supabase/config.toml` | Add seed-form-registrants config |
| `src/components/camp/CamperLookup.tsx` | Add profile completion form for registrants with missing fields |

