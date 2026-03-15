

## Seed WhatsApp Community Groups & Clean Up Test Data

### What will happen

**1. Delete test data** — Remove the "Lagos Marketplace Community" and its 2 test WhatsApp groups (Lagos Island Group, Abuja Group).

**2. Create 7 real communities** — One for each WhatsApp group category, all assigned to the Lagos branch, each with the correct WhatsApp link:

| Community Name | Category | WhatsApp Link |
|---|---|---|
| The Diaspora | diaspora | `https://chat.whatsapp.com/BAh4ws0nqmOFRyHJEApWNx` |
| Tech & Creatives | tech | `https://chat.whatsapp.com/KcSy3zVdPtLAeCKypcGrLX` |
| Governance, Politics & Nation Building | governance | `https://chat.whatsapp.com/DNsFat32GAU754GsiWpcmZ` |
| Family, Health & Lifestyle | family | `https://chat.whatsapp.com/GoE0daeT0qX2lAomekG2Ta` |
| Education | education | `https://chat.whatsapp.com/Do7o1WLCN0L38klxtavskt` |
| Corporate Professionals | corporate | `https://chat.whatsapp.com/EWFWZrwgzy5E7ONKLnjnZ7` |
| Business & Entrepreneurs | business | `https://chat.whatsapp.com/Lvh2K423zouAZfwhPH78t1` |

All communities will be set as active, assigned to the Lagos branch (`cc0392f7-112d-48c1-9d56-3c0816b4d828`), with the WhatsApp links stored on the `whatsapp_link` column.

### Technical details

- Use the data insert tool (not migrations) to DELETE the test community + groups and INSERT the 7 real communities
- The `?mode=gi_t` / `?mode=hqctcli` query params in the WhatsApp links will be preserved as-is since they're part of the valid invite URL
- No schema changes needed — uses existing `missional_communities` table structure
- No code changes needed — the Communities page already renders communities with WhatsApp links from the database

### Files changed
No code files changed. Data-only operations on existing tables.

