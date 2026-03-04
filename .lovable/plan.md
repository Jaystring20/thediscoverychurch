

## Make Event Cards Fully Clickable

The issue: In the `EventCard` component, only the **title text** and the **action button** are wrapped in `<Link>` for special events (camp meeting/anniversary). The card itself is not clickable. For regular events, there's no link at all — just an RSVP button.

### Fix

**`src/pages/Events.tsx` — `EventCard` component**

Wrap the entire card in a clickable `<Link>`:
- Special events (camp meeting, anniversary) → link to their dedicated pages (`/camp-meeting`, `/anniversary`)
- Regular events → link to `/events/${event.id}`
- The whole card becomes clickable with a cursor pointer and hover effect
- Keep the RSVP button functional with `e.stopPropagation()` so clicking RSVP doesn't navigate away

**`src/pages/Events.tsx` — Featured Events section**

Same fix for featured event cards — ensure the entire card area is clickable, not just the inner elements. Regular featured events should also link to `/events/${event.id}`.

### No other files need changes
The `UpcomingEventsPreview` on the homepage already wraps cards in `<Link>` correctly.

