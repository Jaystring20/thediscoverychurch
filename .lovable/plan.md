

# Upgrade PDF Manual Preview to Full-Page Interactive Viewer

## Problem
The current viewer crops pages because it uses a fixed `width` that doesn't adapt to the available dialog space. Navigation feels clunky with small buttons at the bottom.

## What You'll See After the Update

1. **Full-page fit** -- Each slide scales to fill the entire viewer area (both width AND height), so you always see the complete page without scrolling or cropping.
2. **Keyboard navigation** -- Use left/right arrow keys to flip pages while the viewer is open.
3. **Swipe support** -- On mobile, swipe left/right to navigate between pages.
4. **Sleek overlay controls** -- Semi-transparent prev/next arrows overlaid on the sides of the slide (like a photo gallery), instead of separate buttons below.
5. **Progress bar** -- A thin progress indicator at the bottom showing how far through the manual you are.
6. **Smooth transitions** -- Fade animation when switching between pages.
7. **Fullscreen option** -- A button to go true fullscreen for distraction-free reading.

## Technical Details

### Changes to `src/pages/CampMeeting.tsx`

**Dynamic sizing for full-page fit:**
- Replace the fixed `width={Math.min(800, ...)}` with a `ResizeObserver`-based approach that measures the viewer container and calculates both width and height to fit the entire page within the available space, using the PDF page's aspect ratio.
- Add a `containerRef` with `useRef` and a `useEffect` that listens to container size changes.

**Keyboard and swipe navigation:**
- Add a `useEffect` that listens for `ArrowLeft`/`ArrowRight` keydown events when the dialog is open.
- Add touch event handlers (`onTouchStart`, `onTouchEnd`) on the viewer container to detect horizontal swipes.

**Overlay navigation controls:**
- Replace the bottom button bar with semi-transparent arrow buttons positioned absolutely on the left and right edges of the slide viewer, appearing on hover.
- Page counter displayed as a small pill at the bottom center of the viewer.

**Progress bar:**
- A thin colored bar below the viewer showing `(currentPage / numPages) * 100%` width.

**Fullscreen toggle:**
- Add a `Maximize` icon button in the dialog header that calls `document.documentElement.requestFullscreen()` on the dialog content element.

**Page transition animation:**
- Wrap the `Page` component in a framer-motion `AnimatePresence` with a fade transition keyed to `currentPage`.

### No new dependencies
- Uses existing `framer-motion` for animations
- Uses native browser APIs for fullscreen and ResizeObserver
- Uses native touch events for swipe detection

