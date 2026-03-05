

## Send Email Notification When Assigning Camp Coordinators

Currently, when an admin assigns a camp coordinator (either directly or as a pending invite), no email is sent. The coordinator has no idea they've been given access. This plan adds an email notification.

### Changes

#### 1. New Edge Function: `notify-camp-coordinator`
Create `supabase/functions/notify-camp-coordinator/index.ts` that sends an email via Resend to the coordinator's email with:
- Subject: "You've been added as a Camp Coordinator"
- Body: Explains they now have access to manage camp registrations, dorms, and teams
- Includes a direct link to sign in / access the admin dashboard (`https://thediscoverychurch.lovable.app/admin`)
- If they don't have an account yet (pending), the email tells them to sign up first at `/auth`, and the role will be automatically assigned

Parameters: `{ email: string, isPending: boolean }`

Uses the existing `RESEND_API_KEY` secret and sends from `admin@thediscoverylagos.org`.

#### 2. Register in `supabase/config.toml`
Add `[functions.notify-camp-coordinator]` with `verify_jwt = false`.

#### 3. Update `CampManagement.tsx` — trigger email after assignment
After successfully assigning a coordinator (line 176) or saving a pending invite (line 190), call the new edge function:
```typescript
await supabase.functions.invoke('notify-camp-coordinator', {
  body: { email: coordEmail.trim().toLowerCase(), isPending: !profile }
});
```

This is a fire-and-forget call — if the email fails, the role assignment still succeeds (just show a minor warning).

### Email Content
- **For existing users**: "You've been added as a Camp Coordinator for The Discovery Church Camp Meeting. You can now manage registrations, dorm assignments, and activity teams. [Sign in to Admin Dashboard →]"
- **For pending (not yet signed up)**: "You've been invited as a Camp Coordinator for The Discovery Church Camp Meeting. Create your account first, and your coordinator access will be activated automatically. [Create Account →]"

