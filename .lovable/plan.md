

## Add Payment Account Details to Registration Form

Add a styled info card showing the payment account details directly above the "Payment Receipt" upload section in `src/components/camp/CampRegistrationForm.tsx` (around line 207, before the receipt upload `<div>`).

### Content to display
- Registration Fee: ₦10,000
- Account Number: 1032025673
- Bank: VFD Microfinance
- Account Name: Tmcsunday

### Implementation
In `CampRegistrationForm.tsx`, insert a styled card/box (using `bg-primary/5 border border-primary/20 rounded-lg p-4`) with the account details, placed just before the "Payment Receipt" label and upload area. Use a clean layout with labels and values so users can easily copy the details before uploading their receipt.

