

## Fix WhatsApp Buttons Not Clickable

### Root Cause

The `.glow-border::before` pseudo-element (in `src/index.css`) uses `position: absolute; inset: -2px` which creates an invisible overlay on top of the entire card content. Even though it starts at `opacity: 0`, it still captures pointer events because opacity does not affect hit-testing. This blocks clicks on the WhatsApp button (and other interactive elements inside glow-border cards).

### Changes

**1. `src/index.css`** — Add `pointer-events: none` to `.glow-border::before` so the decorative gradient border overlay doesn't block clicks on card content.

**2. `src/pages/Communities.tsx`** — Replace the WhatsApp `<Button>` with a native `<a>` tag. Native anchor tags with `href` handle deep linking better on mobile devices (the OS intercepts the navigation and opens the WhatsApp app directly). Keep `rel="noopener noreferrer"` for security.

**3. `src/pages/OnboardingCommunities.tsx`** — Same change: replace the WhatsApp `<Button onClick={window.location.href}>` with a native `<a href>` styled as a button.

### Why this matters

- `pointer-events: none` on the pseudo-element is a one-line CSS fix that also prevents click-blocking on every other card in the app that uses `glow-border`
- Native `<a>` tags let the browser/OS handle the WhatsApp URL intent natively, which is more reliable for launching the app on mobile than JavaScript-based navigation

### Files changed
- `src/index.css` (1 line addition)
- `src/pages/Communities.tsx` (button → anchor tag)
- `src/pages/OnboardingCommunities.tsx` (button → anchor tag)

