

## Integrate WhatsApp Links into Communities

### Overview
Add a `whatsapp_link` column to the `missional_communities` table, display a "Join on WhatsApp" button on each community card (alongside the existing in-app join/leave), and create an admin Communities management tab to add/edit communities with their WhatsApp links.

### 1. Database Migration
Add a nullable `whatsapp_link` text column to `missional_communities`:
```sql
ALTER TABLE public.missional_communities ADD COLUMN whatsapp_link text;
```

### 2. Communities Page (`src/pages/Communities.tsx`)
- Add a green "Join on WhatsApp" button below the existing join/leave button on each card, visible only when `community.whatsapp_link` is set
- Opens the WhatsApp link in a new tab (`window.open(community.whatsapp_link, '_blank')`)
- Style with WhatsApp green (`bg-[#25D366]`) and a WhatsApp-style icon (use `MessageCircle` from lucide or an inline SVG)

### 3. Admin Communities Management (new component)
Create `src/components/admin/CommunitiesManagement.tsx` with:
- Table listing all communities (name, category, branch, WhatsApp link, active status)
- Add/Edit dialog with fields: name, description, category (dropdown from existing categories), branch (dropdown), meeting day, meeting time, location, max members, WhatsApp link, image URL, is_active toggle
- Delete functionality
- This reuses the same `missional_communities` table with admin RLS (already allows admin updates)

### 4. Admin Dashboard (`src/pages/AdminDashboard.tsx`)
- Add a new "Communities" tab with a `Users` icon
- Import and render `CommunitiesManagement` component

### Summary
| Area | Change |
|------|--------|
| Database | Add `whatsapp_link` text column |
| Communities page | Add WhatsApp button per card |
| Admin component | New `CommunitiesManagement.tsx` for CRUD |
| Admin dashboard | New "Communities" tab |

