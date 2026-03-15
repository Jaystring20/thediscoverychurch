

## Update WhatsApp Buttons: Text & Deep Linking

### Changes

**1. Button text** — Change "Join WhatsApp Community" to **"Join WhatsApp Group"** across both pages (`Communities.tsx` and `OnboardingCommunities.tsx`).

**2. Use WhatsApp deep links** — Replace `window.open(url, '_blank')` with direct navigation via `window.location.href` using the WhatsApp API deep link format. WhatsApp invite links (`https://chat.whatsapp.com/...`) already natively trigger the WhatsApp mobile app when opened on a device that has WhatsApp installed. By using `window.location.href` instead of `window.open(..., '_blank')`, we avoid a blank tab and let the OS handle the intent directly — launching the WhatsApp app on mobile or the WhatsApp desktop/web app on desktop.

### Files changed

- **`src/pages/Communities.tsx`** — Change button text from "Join WhatsApp Community" to "Join WhatsApp Group"; change `window.open(url, '_blank')` to `window.location.href = url`
- **`src/pages/OnboardingCommunities.tsx`** — Same text and link changes for the WhatsApp button and sub-group links

