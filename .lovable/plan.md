

## Add "Camp Coordinator" Role for Limited Camp Management Access

### What this does
Creates a new `camp_coordinator` role that gives designated people access to only the Camp tab of the admin dashboard (registrants, dorms, teams, industry). Admins can assign this role by entering the person's email — if the person doesn't have an account yet, they sign up normally and the role is already waiting for them.

### Changes

#### 1. Database: Add new role to `app_role` enum
Add `camp_coordinator` to the existing `app_role` enum type via migration:
```sql
ALTER TYPE public.app_role ADD VALUE 'camp_coordinator';
```

#### 2. Database: Update RLS policies on camp tables
The camp tables (`camp_registrants`, `camp_dorm_rooms`, `camp_dorm_assignments`, `camp_activity_teams`, `camp_activity_assignments`) currently restrict write access to `admin` only. Update these policies to also allow `camp_coordinator`:
- Replace `has_role(auth.uid(), 'admin')` with `(has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'camp_coordinator'))` on all INSERT/UPDATE/DELETE policies for these five tables.

#### 3. Admin Dashboard: Add "Assign Camp Coordinator" UI
In `CampManagement.tsx`, add a section (visible to admins only) with:
- An email input + "Assign" button
- When submitted: look up the email in `profiles` table. If found, insert a `user_roles` row with `role = 'camp_coordinator'`. If not found, insert a row with `user_id = NULL` into a new `pending_role_assignments` table so the role is granted on signup.
- A list of current camp coordinators with the ability to remove them.

Actually, a simpler approach: since the `handle_new_user` trigger already creates a profile on signup, the admin can pre-assign the role by finding the user's profile by email. If the user hasn't signed up yet, we create a `pending_camp_coordinators` table that stores the email, and a trigger on profile creation checks this table and grants the role automatically.

#### 4. Database: Create `pending_camp_coordinators` table
```sql
CREATE TABLE public.pending_camp_coordinators (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  assigned_by uuid REFERENCES auth.users(id),
  created_at timestamptz DEFAULT now()
);
ALTER TABLE public.pending_camp_coordinators ENABLE ROW LEVEL SECURITY;
-- Only admins can manage
CREATE POLICY "Admins can manage" ON public.pending_camp_coordinators FOR ALL USING (has_role(auth.uid(), 'admin'));
```

#### 5. Database: Update `handle_new_user` trigger
Add logic to check `pending_camp_coordinators` — if the new user's email matches, grant `camp_coordinator` role and delete the pending row.

#### 6. `AdminDashboard.tsx`: Allow camp coordinators access
Update the role check to allow both `admin` and `camp_coordinator`. For `camp_coordinator`, only show the "Camp" tab (hide Users, Content, Sermons, Events, Registrations, Newsletter tabs).

#### 7. `CampManagement.tsx`: Add coordinator management section
Add a new sub-tab or card at the top (admin-only) showing:
- Input field for email + "Add Coordinator" button
- List of current coordinators (from `user_roles` where role = `camp_coordinator`) with remove button
- Pending invites (from `pending_camp_coordinators`) with cancel button

### Flow
1. Admin enters coordinator's email in the Camp management section
2. If the person already has an account → role is assigned immediately
3. If not → email is saved to pending table; when they sign up, the trigger auto-assigns the role
4. Coordinator logs in → sees Admin Dashboard with only the Camp tab
5. Admin can revoke the role at any time

