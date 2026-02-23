

# Add PDF Preview + Download for ADVANCE Camp Manual

## Summary
Replace the current download-only manual card with an interactive section that lets visitors **preview the PDF inline** (embedded viewer) and also **download it** -- all without leaving the page.

## What visitors will see
- A new "Preview Manual" button alongside the existing "Download Manual" button
- Clicking "Preview Manual" opens a dialog/modal with the PDF displayed in an embedded viewer
- Inside the modal, a "Download" button is also available so they can grab the file after previewing
- The existing direct download button remains for quick access

## Technical Details

### 1. Add a PDF preview dialog in `src/pages/CampMeeting.tsx`
- Import `Dialog`, `DialogContent`, `DialogHeader`, `DialogTitle`, `DialogClose` from the existing dialog component
- Add a state variable `previewOpen` to control the modal
- Add a "Preview Manual" button (using the `Eye` or `FileText` icon) next to the existing download button
- Inside the dialog, embed the PDF using an `<iframe>` pointing to `/downloads/advance-camp-manual.pdf` -- this uses the browser's native PDF viewer (no extra dependencies needed)
- Include a "Download" button inside the dialog footer as well

### 2. Updated manual card layout (lines ~476-494)
- Two buttons side by side: "Preview Manual" and "Download Manual (PDF)"
- The preview dialog renders a full-width iframe showing the PDF
- Dialog sized to `max-w-4xl` and tall enough for comfortable reading

### 3. No new dependencies
- Uses the browser's built-in PDF rendering via `<iframe>`
- Leverages existing `Dialog` component from the UI library
- No database or backend changes needed

