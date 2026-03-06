

## Auto-Redirect Coordinators/Admins on Every Sign-In

The current redirect in `Auth.tsx` already works each time a user visits the `/auth` page while logged in. But the real issue is: if a coordinator opens the app directly (e.g., bookmarks `/`, refreshes the homepage), they land on the homepage and have to manually find the Camp Dashboard link.

### Fix

Move the role-check redirect logic into the **AuthContext** so it runs globally whenever a session is established — not just on the `/auth` page.

### Changes to `src/contexts/AuthContext.tsx`

Inside the `onAuthStateChange` listener, after setting the user/session state, perform the role check. If the user has `admin` or `camp_coordinator` role, call `window.location` redirect to `/admin` (only if they're currently on `/` or `/auth` — to avoid disrupting navigation to other pages like `/events`).

Alternatively, a simpler approach: add a small `useEffect` in `src/App.tsx` (or a new wrapper component) that watches the `user` from `useAuth()` and redirects coordinators/admins to `/admin` when they land on `/`. This avoids coupling navigation logic into the auth context.

**Recommended approach — new hook or effect in `AnimatedRoutes.tsx`:**

- After auth loads, if user exists and current path is `/` or `/auth`, check roles via RPC
- If coordinator/admin → `navigate("/admin")`
- Regular users are unaffected

### Files changed

| File | Change |
|------|--------|
| `src/components/AnimatedRoutes.tsx` | Add role-check redirect effect that runs on every app load when user is on `/` or `/auth` |
| `src/pages/Auth.tsx` | Remove the duplicate redirect logic (now handled globally) |

