

## Printable Room Roster for Camp Check-In

Add a "Print Roster" button to the Dorms tab that opens a print-optimized view of all rooms with their details.

### Approach

Create a new component `src/components/admin/PrintableRoomRoster.tsx` that renders a print-friendly layout, and add a button in `CampManagement.tsx` to trigger it.

### New file: `src/components/admin/PrintableRoomRoster.tsx`

A dialog/modal component that:
- Receives `dormRooms`, `dormAssignments`, `registrants` as props
- Renders each room as a card/table row showing:
  - Room name + gender
  - Leader name (highlighted with crown icon) + phone + campus
  - All occupants listed with: name, campus, phone, industry
  - Empty slots shown as blank rows (capacity - assigned count)
- Uses `@media print` CSS to hide the dialog chrome and show only the roster
- Groups rooms by gender (Male rooms first, then Female)
- A "Print" button that calls `window.print()`

### Changes to `CampManagement.tsx`

- Import `PrintableRoomRoster`
- Add a `Printer` icon button next to existing controls in the Dorms tab header
- Pass current state data as props

### Print styling

Add print-specific CSS in the component using Tailwind's `print:` utilities:
- Hide non-roster elements
- Clean black-and-white layout
- Page breaks between gender groups
- Compact table format optimized for A4

