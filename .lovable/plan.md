

## Move Ruth Adeoye: RSVP RING-ROAD → HOUSE OF SARAH

### Confirmed Data
- **Registrant ID**: `7b8788ec-e979-423b-ae50-a2d53040bb0d`
- **Current assignment ID**: `843cae97-2158-4aba-aac3-a3bda1de5a3d`
- **Current room**: RSVP RING-ROAD (`45bcaf6d-d966-48fd-beb0-3d04342798bc`)
- **Target room**: HOUSE OF SARAH (`21c0f388-3654-47ca-a3d1-3668c7e5b7c6`) — capacity 4, female

### Action
Update the existing dorm assignment record to point to the new room:

```sql
UPDATE camp_dorm_assignments 
SET room_id = '21c0f388-3654-47ca-a3d1-3668c7e5b7c6'
WHERE id = '843cae97-2158-4aba-aac3-a3bda1de5a3d';
```

This is a single UPDATE statement — no other changes needed.

