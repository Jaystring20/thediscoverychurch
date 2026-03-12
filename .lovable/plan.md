

## Add WhatsApp Community + Group Links to Communities

### Current State
Each community has a single `whatsapp_link` field. The user needs a hierarchical structure: one **WhatsApp Community link** (parent) plus multiple **WhatsApp Group links** underneath.

### Plan

#### 1. Database: New `community_whatsapp_groups` table
Create a new table to store multiple WhatsApp group links per community:

```sql
CREATE TABLE public.community_whatsapp_groups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  community_id uuid NOT NULL REFERENCES public.missional_communities(id) ON DELETE CASCADE,
  name text NOT NULL,
  whatsapp_link text NOT NULL,
  sort_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.community_whatsapp_groups ENABLE ROW LEVEL SECURITY;

-- Public read
CREATE POLICY "Anyone can view whatsapp groups" ON public.community_whatsapp_groups
  FOR SELECT TO public USING (true);

-- Admin CRUD
CREATE POLICY "Admins can manage whatsapp groups" ON public.community_whatsapp_groups
  FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin')) WITH CHECK (has_role(auth.uid(), 'admin'));
```

The existing `whatsapp_link` column on `missional_communities` will serve as the **main Community link**.

#### 2. Admin Communities Tab — Add Group Management
In `CommunitiesManagement.tsx`:
- Keep the existing "WhatsApp Community Link" field in the create/edit dialog (this is the parent community link)
- After saving a community, show a **"Manage Groups"** button per row
- Clicking it opens a sub-dialog listing WhatsApp groups for that community with add/edit/delete (name + link fields)

#### 3. Communities Page — Display Both Links
In `Communities.tsx`, update each community card:
- Show the green **"Join WhatsApp Community"** button (existing `whatsapp_link`)
- Below it, list individual group links as smaller buttons/chips (fetched from `community_whatsapp_groups`), e.g. "Lagos Group", "Abuja Group"

```text
┌─────────────────────────────┐
│  Community Card             │
│  ...details...              │
│                             │
│  [Join Community]           │  ← in-app join
│  [Join WhatsApp Community]  │  ← main community link (green)
│  ┌─ WhatsApp Groups ──────┐│
│  │ 🔗 Lagos  🔗 Abuja     ││  ← individual group links
│  │ 🔗 Diaspora            ││
│  └─────────────────────────┘│
└─────────────────────────────┘
```

### Files Changed
| File | Change |
|------|--------|
| Database migration | New `community_whatsapp_groups` table |
| `CommunitiesManagement.tsx` | Add group management sub-dialog |
| `Communities.tsx` | Fetch and display group links below community link |

