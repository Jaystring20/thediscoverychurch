

## Enhanced Camp Coordinator Onboarding

Two changes: (1) richer onboarding email with step-by-step instructions, and (2) interactive tooltip tour on the Camp Dashboard for first-time coordinators.

### 1. Improve the coordinator notification email

**File:** `supabase/functions/notify-camp-coordinator/index.ts`

Expand the HTML email to include a clear numbered onboarding guide:

**For pending users (no account yet):**
1. Click "Create Account" using this exact email address
2. Once signed up, your Camp Coordinator access activates automatically
3. Click your profile avatar (top-right) and select "Camp Dashboard"
4. You'll see four tabs: Registrants, Dorms, Teams, and Industry groups

**For existing users:**
1. Click "Sign in" below to access the platform
2. Click your profile avatar (top-right) and select "Camp Dashboard"
3. You'll see four tabs to manage camp logistics

Include a "What You Can Do" section in the email explaining each tab:
- **Registrants** -- View and export all camp registrants, filter by gender/campus/industry
- **Dorms** -- Manage dorm room assignments; auto-assign ensures no same-campus roommates
- **Teams** -- Manage activity team assignments balanced by gender and campus
- **Industry** -- View industry-based networking groups

Style these as a clean numbered list with icons/bold headers in the HTML email.

### 2. Add interactive tooltip tour to Camp Dashboard

**New file:** `src/components/admin/CampDashboardTour.tsx`

Create a guided tooltip tour component that:
- Uses localStorage key `camp-tour-completed` to track if the user has seen the tour
- Shows automatically on first visit for camp coordinators
- Displays a sequence of 4-5 tooltip steps highlighting each tab and key actions:
  1. **Welcome** -- "Welcome to your Camp Dashboard! Let's walk through the key sections."
  2. **Registrants tab** -- "View all camp registrants here. Use filters to narrow by gender, campus, or industry. Export to CSV anytime."
  3. **Dorms tab** -- "Manage dorm room assignments. Use 'Auto-Assign' to intelligently place campers ensuring no same-campus roommates."
  4. **Teams tab** -- "Activity teams are balanced by gender and campus. Auto-assign or manually adjust."
  5. **Industry tab** -- "Industry networking groups connect campers in similar professional fields."
- Each step highlights the relevant tab using a popover/tooltip anchored to the tab element
- Has "Next", "Back", and "Skip Tour" buttons
- Uses existing Radix Popover component for positioning
- Stores completion in localStorage so it only shows once
- Includes a "Restart Tour" button (small, subtle) in the dashboard header for coordinators

**File:** `src/components/admin/CampManagement.tsx`

- Import and render `CampDashboardTour` at the top of the component
- Pass refs for each tab trigger so the tour can anchor to them
- Add a small "?" button in the header area that restarts the tour

### Technical approach

The tour component will:
- Use `useState` for current step index and visibility
- Use `useEffect` to check localStorage on mount
- Use Radix `Popover` (already installed) positioned relative to tab elements via refs
- Apply a subtle backdrop overlay (semi-transparent) to focus attention on the highlighted element
- Animate transitions between steps using framer-motion (already installed)

No database changes needed. No new dependencies.

