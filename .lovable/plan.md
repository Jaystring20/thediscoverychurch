

## Fix Duplicate Check Ordering

Move the duplicate email check in `CampRegistrationForm.tsx` to run **after** basic field validation but **before** the receipt file check. This way, returning users get told "you've already registered" without needing to upload a receipt first.

### Change in `src/components/camp/CampRegistrationForm.tsx`

Reorder `handleSubmit` (lines 160-190):

1. Validate required fields (name, email, gender, campus) — keep as-is
2. Validate email format — keep as-is
3. **Move duplicate check here** (query `camp_registrants` by email) — before receipt check
4. Receipt file check — moved after duplicate check
5. Rest of submission logic unchanged

