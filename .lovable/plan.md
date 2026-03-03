

## Add Camp Meeting to Events Hub with Upcoming/Past Tabs

Transform the Events page into a full event calendar hub with tabbed navigation for Upcoming and Past events, and add Camp Meeting as an event that links to its dedicated page.

### Changes

#### 1. Database migration — Insert Camp Meeting event
Insert "ADVANCE Camp Meeting 2026" into the `events` table:
- Title: "ADVANCE Camp Meeting 2026"
- Start: March 20, 2026 4:00 PM WAT (3:00 PM UTC)
- End: March 22, 2026 6:00 PM WAT (5:00 PM UTC)
- Location: "Faith Foundation, Ibadan"
- `is_featured: true`
- `event_type: 'in_person'`

#### 2. Update `src/pages/Events.tsx`

**Fetch both upcoming and past events:**
- Change `fetchEvents` to run two queries: one for upcoming events (`gte start_date now`), one for past events (`lt start_date now`, ordered descending)
- Store in separate state: `upcomingEvents` and `pastEvents`

**Add Tabs UI:**
- Import `Tabs, TabsList, TabsTrigger, TabsContent` from the existing tabs component
- Add an "Upcoming" / "Past" tab switcher above the events list (right side, `lg:col-span-3` area)
- Upcoming tab shows current behavior (calendar filter, branch filter, RSVP)
- Past tab shows past events in a simpler read-only list (no RSVP button, just date/title/location)
- Calendar sidebar highlights dates from whichever tab is active

**Camp Meeting detection (mirrors Anniversary pattern):**
- Detect events where `title.toLowerCase().includes('camp meeting')`
- In both featured cards and event list items, wrap with `<Link to="/camp-meeting">` and show a "Camp Meeting" badge
- Show "View Details" button linking to `/camp-meeting` instead of RSVP

**Hero section title update:**
- Change from "Upcoming Events" to just "Events" since it now covers both

#### 3. Update `src/components/sections/UpcomingEventsPreview.tsx`
- Add same Camp Meeting detection: if title includes "camp meeting", wrap the card with `<Link to="/camp-meeting">`

### No new dependencies needed
Uses existing `Tabs` component and `react-router-dom` Link.

