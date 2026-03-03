

## Clean Up Test Camp Registrations

Delete 18 test/duplicate camp registrants and their related dorm and activity assignments using a database migration.

### Records to delete

**14 @test.com entries:** John Doe, Jane Smith, Mike Brown, Sarah Lee, David Ola, Grace Ade, Peter Ayo, Blessing Oke, James Eke, Esther Bola, Daniel Uche, Mercy Ife, Sam Lagos, Ruth Bodija

**4 duplicate test entries:** 3x Jeremiah Adeyemi (jerryadeyemi20@gmail.com, jaydigitalstrategist@gmail.com, jeremiah.adeyemi@miva.edu.ng) + 1x Jeremiah Taiwo Adeyemi (jerryadeyemi20@gmail.com)

### Remaining real registrations
After cleanup, only real registrants will remain (e.g., Akinpelu Olumayowa, Victor Ogunsesan).

### Technical approach
One SQL migration that:
1. Deletes `camp_dorm_assignments` for matching registrant IDs
2. Deletes `camp_activity_assignments` for matching registrant IDs  
3. Deletes the `camp_registrants` rows themselves

All within a single transaction for safety.

