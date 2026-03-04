

## Replace Anniversary Banner with Upcoming Camp Meeting Banner

The Anniversary event (Jan 24-25, 2026) is now in the past. The top banner on the Events page (lines 148-173) still hardcodes the Anniversary promotion. It should instead feature the next upcoming event dynamically — currently that's the Camp Meeting.

### Changes

#### `src/pages/Events.tsx`

**Replace the hardcoded Anniversary banner (lines 148-173)** with a dynamic "Featured Upcoming Event" banner:
- Use the first item from `featuredEvents` (which already filters `upcomingEvents` where `is_featured === true`)
- If no featured upcoming event exists, hide the banner entirely
- Display the event title, date, and a "Learn More" link that uses the existing `getSpecialEventLink()` helper (falls back to `/events/${id}`)
- Keep the same visual style (gradient bar, sparkles icon, rounded button)

This means the Camp Meeting will automatically appear as the banner now, and when it passes, the next featured upcoming event will take its place — no more hardcoded content.

**Also remove the Anniversary from the "Featured Events" section** — since `featuredEvents` already filters from `upcomingEvents` only (line 144), the Anniversary won't appear there. No change needed for that.

#### No database changes needed
The Anniversary event already has the correct past date and will naturally appear in the Past tab.

