

## Clean Up Embedded Google Form

Improve the iframe styling and add a loading state so the Google Form feels like a native part of the page.

### Changes

**File: `src/pages/CampMeeting.tsx`**

1. **Add loading state for iframe**
   - Add a `useState` boolean (`iframeLoaded`) defaulting to `false`
   - Attach an `onLoad` handler to the iframe that sets it to `true`
   - While loading, show a skeleton/spinner overlay inside the card (using the existing `Skeleton` component or a simple spinner)
   - Once loaded, hide the skeleton and reveal the iframe

2. **Increase iframe height**
   - Bump from `800px` to `1100px` to reduce internal scrolling within the Google Form

3. **Add sign-in explanation banner**
   - Insert a small info note above the iframe (inside the card) explaining: "You may need to sign in with Google to upload your payment receipt"
   - Use a subtle `Info` icon from lucide-react with muted styling

4. **Polish card styling**
   - Remove the `p-0` on `CardContent` and use tighter padding (`p-2` or `p-1`) so rounded corners clip the iframe cleanly
   - Add `rounded-lg overflow-hidden` to the iframe itself so it blends with the card border
   - Slightly increase border opacity for better definition (`border-primary/30`)

### No backend or database changes needed.

