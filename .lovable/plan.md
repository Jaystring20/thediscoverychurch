

## Add Ruth Adeoye as New Camp Registrant + Assign to HOUSE OF SARAH

### What happened
The previous action only moved the existing registrant **Akinpelu Olumayowa** (who already had the email mayokins@hotmail.com) to HOUSE OF SARAH. Ruth Adeoye was never inserted as a new registrant. The count remains at 88.

### What needs to happen
Two data operations using the insert tool (no schema changes needed):

**Step 1 — Insert Ruth Adeoye into `camp_registrants`**
```sql
INSERT INTO camp_registrants (name, email, phone, gender, campus_slug, branch_id)
VALUES ('Ruth Adeoye', 'mayokins@hotmail.com', NULL, 'female', 'ring-road', '61911b4e-2081-483d-909b-12a1f9c94042')
RETURNING id;
```
This brings the count from 88 → 89.

**Step 2 — Assign her to HOUSE OF SARAH**
Using the returned ID from Step 1:
```sql
INSERT INTO camp_dorm_assignments (registrant_id, room_id)
VALUES ('<ruth_id>', '21c0f388-3654-47ca-a3d1-3668c7e5b7c6');
```

HOUSE OF SARAH currently has 3 of 4 spots filled — Ruth will take the 4th.

### Also: Revert Akinpelu Olumayowa
Since the previous move was a mistake (we moved Akinpelu instead of adding Ruth), we should move Akinpelu Olumayowa back to RSVP RING-ROAD:
```sql
UPDATE camp_dorm_assignments 
SET room_id = '45bcaf6d-d966-48fd-beb0-3d04342798bc'
WHERE id = '843cae97-2158-4aba-aac3-a3bda1de5a3d';
```

### Summary of changes
1. Revert Akinpelu Olumayowa back to RSVP RING-ROAD
2. Insert Ruth Adeoye as new female registrant (Ring Road branch)
3. Assign Ruth to HOUSE OF SARAH (spot 4 of 4)

No code or schema changes needed — data operations only.

