

## Fix: Camp Coordinators Can't See Admin Dashboard Link

### Problem
The Header component only checks for the `admin` role when deciding whether to show the "Admin Dashboard" link in the user dropdown menu. Users with the `camp_coordinator` role (like `jerryadeyemi20@gmail.com`) have the role correctly assigned in the database, but they can't see the link to navigate to `/admin`.

### Changes

#### 1. Update `src/components/layout/Header.tsx`
Update the `checkAdminRole` function to also check for `camp_coordinator`:
```typescript
const [adminRes, coordRes] = await Promise.all([
  supabase.rpc('has_role', { _user_id: user.id, _role: 'admin' }),
  supabase.rpc('has_role', { _user_id: user.id, _role: 'camp_coordinator' }),
]);
setIsAdmin(!!adminRes.data || !!coordRes.data);
```

This will make the "Admin Dashboard" link appear for camp coordinators. When they click it, the `AdminDashboard.tsx` page already handles showing only the Camp tab for coordinators.

#### 2. Update the menu label for coordinators (optional enhancement)
Show "Camp Dashboard" instead of "Admin Dashboard" for camp coordinators, so it's clearer what they'll access. This requires tracking both roles separately in state and conditionally rendering the label.

### Summary
One file change (`Header.tsx`) -- the role check needs to include `camp_coordinator` alongside `admin`.

