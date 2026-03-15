

## Option A + B: Community Hierarchy Redesign + Post-Registration Onboarding

### Overview
Two changes: (A) Restructure the Communities page to visually show WhatsApp Community → Groups hierarchy with expandable/collapsible cards, and (B) Add a post-signup onboarding step that recommends communities based on the user's branch.

---

### Option B: Post-Registration Community Recommendations

**File: `src/pages/Auth.tsx`**

After successful signup (line 182, before `navigate("/")`), redirect to a new route `/onboarding/communities` instead of `/`.

**New file: `src/pages/OnboardingCommunities.tsx`**

A dedicated onboarding page shown once after signup:
- Fetches communities filtered by the user's `branch_id` from their profile
- Also fetches `community_whatsapp_groups` for each
- Shows a friendly "Welcome! Here are communities near you" header
- Displays community cards with WhatsApp Community + Group links
- "Join" buttons for in-app membership + WhatsApp invite links
- A "Skip" / "Continue to App" button at the bottom that navigates to `/`

**File: `src/App.tsx`** — Add route `/onboarding/communities` pointing to the new page.

---

### Option A: Communities Page Hierarchy Redesign

**File: `src/pages/Communities.tsx`**

Replace the flat card grid with an expandable hierarchy layout:

1. Each community becomes an **expandable card** using `Collapsible` from Radix (already in project)
2. The collapsed state shows: community name, category badge, member count, meeting info, and the main "Join WhatsApp Community" button
3. Clicking the card or a chevron expands it to reveal:
   - The sub-group links as chips (from `community_whatsapp_groups`)
   - Join/Leave community button
   - Full description
4. Visual hierarchy: the main WhatsApp Community link is prominent (green button), sub-groups are nested below with indent and smaller styling

```text
┌──────────────────────────────────┐
│ ▼ Business & Entrepreneurs       │  ← clickable header
│   📍 Lagos  📅 Wednesdays        │
│   [Join WhatsApp Community]      │  ← main link always visible
│                                  │
│   ┌─ Groups ───────────────────┐ │  ← expanded section
│   │ 🔗 Lagos Island            │ │
│   │ 🔗 Abuja Chapter           │ │
│   │ 🔗 Diaspora                │ │
│   └────────────────────────────┘ │
│   [Join Community] [Leave]       │
└──────────────────────────────────┘
```

---

### Files Changed

| File | Change |
|------|--------|
| `src/pages/Communities.tsx` | Refactor cards to use Collapsible with hierarchy layout |
| `src/pages/OnboardingCommunities.tsx` | New post-signup community recommendation page |
| `src/pages/Auth.tsx` | Redirect to onboarding after signup |
| `src/App.tsx` | Add `/onboarding/communities` route |

### Technical Notes
- No database changes needed — uses existing `missional_communities`, `community_whatsapp_groups`, and `community_members` tables
- The Collapsible component from `@radix-ui/react-collapsible` is already installed and exported from `src/components/ui/collapsible.tsx`
- The onboarding page uses the user's `branch_id` from their profile to filter relevant communities

