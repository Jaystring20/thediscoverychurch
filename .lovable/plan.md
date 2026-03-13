

## Fix: Admin Cannot Create Communities (RLS Policy Issue)

### Problem
The INSERT policy on `missional_communities` requires `leader_id = auth.uid()` even for admins. The admin component doesn't set `leader_id`, so inserts fail with an RLS violation.

### Solution

**1. Database migration** — Update the INSERT policy to allow admins to bypass the `leader_id` check:

```sql
DROP POLICY "Users can create communities as leader in their branch" ON public.missional_communities;

CREATE POLICY "Users can create communities" ON public.missional_communities
  FOR INSERT TO authenticated
  WITH CHECK (
    has_role(auth.uid(), 'admin'::app_role)
    OR
    (leader_id = auth.uid() AND branch_id IN (SELECT p.branch_id FROM profiles p WHERE p.id = auth.uid()))
  );
```

**2. Admin component** — Optionally set `leader_id` to the current user when creating from admin, so the community has an owner. Add `leader_id: (await supabase.auth.getUser()).data.user?.id` to the insert payload in `CommunitiesManagement.tsx`.

### Files Changed
| File | Change |
|------|--------|
| Database migration | Update INSERT policy for admins |
| `CommunitiesManagement.tsx` | Add `leader_id` to insert payload |

