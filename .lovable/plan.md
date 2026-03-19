

## Fix: Room Roster Print/Download Not Working

### Problem
The current approach uses `window.print()` which relies on CSS `@media print` rules to hide everything except the dialog content. This is fragile — the Radix dialog overlay, positioning, and z-index all interfere with the browser's print rendering. The dialog content often doesn't render correctly in the print preview, or the overlay blocks it entirely.

### Solution
Instead of trying to print from inside a dialog, generate a dedicated print-friendly page in a new window with the roster content rendered as plain HTML — no dialog, no overlay, no Radix portal issues.

### Changes — `PrintableRoomRoster.tsx`

1. **Replace `window.print()`** with a function that:
   - Opens a new browser window
   - Writes a complete standalone HTML document with the roster tables
   - Calls `window.print()` on that new window
   - This lets the browser's "Save as PDF" work reliably

2. **Remove the `<style>` block** with `@media print` hacks — no longer needed

3. **Keep the dialog as-is** for on-screen preview — the Print button just triggers the new-window approach

### Technical Approach
```tsx
const handlePrint = () => {
  const printWindow = window.open('', '_blank');
  if (!printWindow) return;
  
  // Build HTML string with inline styles for the roster tables
  // Write to new window, then call print()
  printWindow.document.write(htmlContent);
  printWindow.document.close();
  printWindow.print();
};
```

The HTML content will be built from the same `dormRooms`, `dormAssignments`, and `registrants` data, rendered as a plain HTML table with inline CSS — guaranteed to work with browser print/save-as-PDF.

### File
`src/components/admin/PrintableRoomRoster.tsx` — rewrite `handlePrint` function, remove `@media print` style block.

