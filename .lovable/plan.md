

## Remove Twilio Bulk Send, Keep WhatsApp Share Buttons

The WhatsApp share buttons on `/camp-feedback` and the Camp Meeting page are already working — no changes needed there.

### Cleanup — Remove Twilio-related code

1. **Delete `supabase/functions/send-camp-feedback-whatsapp/index.ts`** — the bulk send edge function

2. **`supabase/config.toml`** — Remove the `[functions.send-camp-feedback-whatsapp]` config block

3. **`src/components/admin/CampManagement.tsx`** — Remove the "Send via WhatsApp" bulk send button, confirmation dialog, and related handler from the Feedback sub-tab. Keep everything else (stats, feedback list, print).

### What stays
- "Share on WhatsApp" button on `/camp-feedback` page (already working)
- "Share on WhatsApp" button on Camp Meeting page feedback section (already working)
- QR code on both pages (already working)

3 files changed, 1 file deleted. No database changes.

