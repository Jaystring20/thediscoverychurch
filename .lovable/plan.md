

## Surface and Fix "Other" / Missing Industry for Camp Registrants

### Problem
38 registrants have "Other" or no industry set. They can't be properly sorted into Industry Groups, and there's no easy way to see who they are and update them from the dashboard.

### Solution
Add an "Unassigned / Other" section at the top of the **Industry Groups tab** that lists all registrants with `NULL`, empty, or `"Other"` industry — with an inline editable dropdown so you can quickly assign each one to a real industry without opening the full edit dialog.

### Changes — `src/components/admin/CampManagement.tsx`

**1. Add an "Needs Industry" alert section** at the top of the Industry tab (before the existing groups):
- Show a count badge: "38 registrants need an industry"
- List each registrant with their name, campus, and an inline `<Select>` dropdown pre-populated with the standard INDUSTRIES list
- On selection, immediately UPDATE the registrant's industry in the database and refresh

**2. Inline update handler**:
```tsx
const handleQuickIndustryUpdate = async (regId: string, newIndustry: string) => {
  await supabase.from("camp_registrants").update({ industry: newIndustry }).eq("id", regId);
  fetchAll(); // refresh data
};
```

**3. Filter logic**: Registrants with `industry === null || industry === "" || industry === "Other"` appear in this section. Once updated, they move into their proper industry group automatically.

### UI Layout (Industry Tab)
```text
┌─────────────────────────────────────────────┐
│ ⚠ 38 registrants need an industry assigned  │
│                                             │
│  Abolaji Ige (ring-road)    [Select ▾]     │
│  Adeoluwa Adedeji (ring-road) [Select ▾]  │
│  ...                                        │
├─────────────────────────────────────────────┤
│ Technology (12)                              │
│  • Member 1  • Member 2  ...                │
│ Finance & Banking (8)                        │
│  • Member 1  ...                             │
└─────────────────────────────────────────────┘
```

### File
`src/components/admin/CampManagement.tsx` — modify the Industry tab content (lines ~1848-1882) to add the unassigned section with inline selects.

