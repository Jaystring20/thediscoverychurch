import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Expand, Pause, Play, X } from "lucide-react";
import { Document, Page, pdfjs } from "react-pdf";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

// react-pdf worker setup for Vite
pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString();

type MarketplaceManualCarouselProps = {
  fileUrl: string;
  title: string;
  subtitle?: string;
  autoplayMs?: number;
};

export function MarketplaceManualCarousel({
  fileUrl,
  title,
  subtitle,
  autoplayMs = 6500,
}: MarketplaceManualCarouselProps) {
  const [open, setOpen] = useState(false);
  const [numPages, setNumPages] = useState<number>(0);
  const [page, setPage] = useState(1);
  const [isPlaying, setIsPlaying] = useState(true);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const total = numPages || 1;

  const pageLabel = useMemo(() => {
    if (!numPages) return "Loading…";
    return `Slide ${page} of ${numPages}`;
  }, [numPages, page]);

  const next = () => setPage((p) => (p >= total ? 1 : p + 1));
  const prev = () => setPage((p) => (p <= 1 ? total : p - 1));

  // Autoplay only while dialog is open
  useEffect(() => {
    if (!open || !isPlaying || !numPages) return;
    const id = window.setInterval(() => next(), autoplayMs);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, isPlaying, numPages, autoplayMs]);

  // Keyboard controls in fullscreen
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key === "ArrowLeft") {
        prev();
        setIsPlaying(false);
      }
      if (e.key === "ArrowRight") {
        next();
        setIsPlaying(false);
      }
      if (e.key === " ") {
        e.preventDefault();
        setIsPlaying((p) => !p);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, numPages]);

  return (
    <div className="mt-10">
      <div className="flex flex-col items-center gap-4">
        <Button
          onClick={() => setOpen(true)}
          className="rounded-full px-6"
        >
          <Expand className="h-4 w-4" />
          <span className="ml-2">Open the 15‑slide manual</span>
        </Button>
        {subtitle ? (
          <p className="text-sm text-muted-foreground text-center max-w-2xl">{subtitle}</p>
        ) : null}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          className="p-0 w-[100vw] max-w-none h-[100dvh] rounded-none border-0 bg-background"
        >
          <div className="relative h-full flex flex-col">
            <DialogHeader className="px-4 md:px-6 py-4 border-b border-border/60">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <DialogTitle className="text-base md:text-lg font-semibold truncate">
                    {title}
                  </DialogTitle>
                  <div className="text-xs md:text-sm text-muted-foreground">{pageLabel}</div>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setIsPlaying((p) => !p)}
                    className="rounded-full"
                    aria-label={isPlaying ? "Pause" : "Play"}
                  >
                    {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setOpen(false)}
                    className="rounded-full"
                    aria-label="Close"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </DialogHeader>

            <div
              ref={containerRef}
              className="relative flex-1 overflow-hidden"
              onMouseEnter={() => setIsPlaying(false)}
              onMouseLeave={() => setIsPlaying(true)}
            >
              {/* soft ambient backdrop */}
              <motion.div
                className="absolute -top-24 -right-24 w-[420px] h-[420px] rounded-full bg-primary/15 blur-[110px]"
                animate={{ scale: [1, 1.12, 1], opacity: [0.25, 0.5, 0.25] }}
                transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
              />
              <motion.div
                className="absolute -bottom-24 -left-24 w-[520px] h-[520px] rounded-full bg-accent/10 blur-[110px]"
                animate={{ scale: [1.1, 1, 1.1], opacity: [0.35, 0.2, 0.35] }}
                transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
              />

              <div className="absolute inset-0 flex items-center justify-center p-4 md:p-8">
                <div className="relative w-full h-full max-w-6xl">
                  <div className="absolute inset-0 rounded-3xl glass-card-strong glow-border" />

                  <div className="relative w-full h-full flex items-center justify-center">
                    <Document
                      file={fileUrl}
                      loading={<div className="text-muted-foreground">Loading manual…</div>}
                      onLoadSuccess={({ numPages: n }) => {
                        setNumPages(n);
                        setPage(1);
                      }}
                      onLoadError={() => {
                        setNumPages(0);
                      }}
                    >
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={page}
                          initial={{ opacity: 0, y: 20, scale: 0.98 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -20, scale: 0.98 }}
                          transition={{ duration: 0.35, ease: "easeOut" }}
                          className="w-full h-full flex items-center justify-center"
                        >
                          <Page
                            pageNumber={page}
                            renderAnnotationLayer={false}
                            renderTextLayer={false}
                            className="max-h-[calc(100dvh-180px)] overflow-hidden"
                            scale={1.15}
                          />
                        </motion.div>
                      </AnimatePresence>
                    </Document>
                  </div>

                  {/* nav arrows */}
                  <div className="absolute inset-y-0 left-0 right-0 flex items-center justify-between px-3 md:px-6 pointer-events-none">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => {
                        prev();
                        setIsPlaying(false);
                      }}
                      className="pointer-events-auto rounded-full w-12 h-12 border-primary/30 bg-background/70 backdrop-blur hover:bg-primary/10"
                      aria-label="Previous slide"
                    >
                      <ChevronLeft className="h-6 w-6" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => {
                        next();
                        setIsPlaying(false);
                      }}
                      className="pointer-events-auto rounded-full w-12 h-12 border-primary/30 bg-background/70 backdrop-blur hover:bg-primary/10"
                      aria-label="Next slide"
                    >
                      <ChevronRight className="h-6 w-6" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            {/* bottom hint */}
            <div className="px-4 md:px-6 py-3 border-t border-border/60 text-xs text-muted-foreground flex items-center justify-center gap-2">
              <span className="hidden md:inline">Use</span>
              <kbd className="px-1.5 py-0.5 rounded bg-muted text-muted-foreground">←</kbd>
              <kbd className="px-1.5 py-0.5 rounded bg-muted text-muted-foreground">→</kbd>
              <span className="hidden md:inline">or Space to play/pause</span>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
