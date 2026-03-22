

## Send Camp Feedback Link via WhatsApp

### Two-Part Approach

**Part 1: WhatsApp Share Link (no setup needed)**
Add a "Share on WhatsApp" button on the Camp Feedback page and Camp Meeting page that opens a pre-filled WhatsApp message with the feedback URL. This works immediately — you tap it, pick a contact or group, and send.

**Part 2: Bulk WhatsApp via Twilio (requires Twilio account)**
Create a backend function + admin UI button to send the feedback link to all campers who have phone numbers. This uses Twilio's WhatsApp API through the connector gateway.

### Requirements for Twilio Bulk Send
- A Twilio account with a WhatsApp-approved sender number (either a Twilio Sandbox for testing or a registered WhatsApp Business number)
- The Twilio connector linked to this project

### Changes