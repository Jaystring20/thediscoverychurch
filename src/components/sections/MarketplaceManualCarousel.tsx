import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";

import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

// Use a bundled worker (more reliable than a CDN in some browsers/networks)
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
  const [previewLoaded, setPreviewLoaded] = useState(false);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [viewerError, setViewerError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const thumbnailRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const thumbnailContainerRef = useRef<HTMLDivElement | null>(null);

  const total = numPages || 1;

  const pageLabel = useMemo(() => {
    if (!numPages) return "Loading…";
    return `Slide ${page} of ${numPages}`;
  }, [numPages, page]);

  const next = useCallback(() => setPage((p) => (p >= total ? 1 : p + 1)), [total]);
  const prev = useCallback(() => setPage((p) => (p <= 1 ? total : p - 1)), [total]);

  const goToPage = useCallback((pageNum: number) => {
    setPage(pageNum);
    setIsPlaying(false);
  }, []);

  // Auto-scroll thumbnail into view when page changes
  useEffect(() => {
    if (!open || !thumbnailRefs.current[page - 1]) return;
    thumbnailRefs.current[page - 1]?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "center",
    });
  }, [page, open]);

  // Autoplay only while dialog is open
  useEffect(() => {
    if (!open || !isPlaying || !numPages) return;
    const id = window.setInterval(() => next(), autoplayMs);
    return () => window.clearInterval(id);
  }, [open, isPlaying, numPages, autoplayMs, next]);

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
  }, [open, numPages, next, prev]);

  // Generate thumbnail page numbers
  const thumbnailPages = useMemo(() => {
    return Array.from({ length: numPages }, (_, i) => i + 1);
  }, [numPages]);

  return (
    <div className="w-full">
      {/* Inline Preview - First Page Visible */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="relative max-w-4xl mx-auto"
      >
        {/* Preview card - clickable area */}
        <div 
          className="relative rounded-2xl overflow-hidden border border-primary/20 glass-card-strong glow-border cursor-pointer group"
          onClick={() => setOpen(true)}
        >
          {/* Glow effect on hover */}
          <motion.div
            className="absolute -inset-4 rounded-3xl bg-gradient-to-r from-primary/30 via-accent/20 to-primary/30 opacity-0 group-hover:opacity-100 blur-2xl transition-opacity duration-500 -z-10"
          />
          
          {/* PDF First Page Preview */}
          <div className="relative w-full bg-muted/30 flex items-center justify-center [&_.react-pdf\_\_Page]:!bg-transparent [&_.react-pdf\_\_Page\_\_canvas]:max-w-full [&_.react-pdf\_\_Page\_\_canvas]:h-auto">
            <Document
              file={fileUrl}
              loading={
                <div className="flex items-center justify-center py-32 text-muted-foreground">
                  <div className="animate-pulse">Loading preview...</div>
                </div>
              }
              onLoadSuccess={({ numPages: n }) => {
                setNumPages(n);
                setPreviewLoaded(true);
                setPreviewError(null);
              }}
              onLoadError={(error) => {
                console.error("PDF load error:", error);
                setPreviewError(
                  "We couldn’t load the manual preview. Please check your connection and try again."
                );
              }}
            >
              {previewError ? (
                <div className="w-full py-16 px-6 text-center">
                  <p className="text-sm text-muted-foreground">{previewError}</p>
                  <div className="mt-4 flex items-center justify-center gap-2">
                    <Button
                      variant="secondary"
                      onClick={(e) => {
                        e.stopPropagation();
                        setPreviewError(null);
                        // Re-mount Document by toggling a tiny state change
                        setPreviewLoaded(false);
                        window.setTimeout(() => setPreviewLoaded(true), 0);
                      }}
                    >
                      Retry
                    </Button>
                    <Button
                      variant="outline"
                      asChild
                      onClick={(e) => e.stopPropagation()}
                    >
                      <a href={fileUrl} target="_blank" rel="noreferrer">
                        Open PDF
                      </a>
                    </Button>
                  </div>
                </div>
              ) : (
                <Page
                  pageNumber={1}
                  renderAnnotationLayer={false}
                  renderTextLayer={false}
                  width={900}
                />
              )}
            </Document>
          </div>
        </div>
        
        {/* Button and subtitle BELOW the card */}
        <div className="flex flex-col items-center gap-3 mt-6">
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.98 }}
          >
            <Button
              size="lg"
              onClick={() => setOpen(true)}
              className="rounded-full px-8 gap-2 shadow-lg shadow-primary/25"
            >
              <Expand className="h-5 w-5" />
              View Full Manual ({numPages || 15} slides)
            </Button>
          </motion.div>
          {subtitle && (
            <p className="text-sm text-muted-foreground text-center max-w-md px-4">
              {subtitle}
            </p>
          )}
        </div>
      </motion.div>

      {/* Fullscreen Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          className="p-0 w-[100vw] max-w-none h-[100dvh] rounded-none border-0 bg-background"
        >
          <div className="relative h-full flex flex-col">
            <DialogHeader className="px-4 md:px-6 py-4 border-b border-border/60 shrink-0">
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

            {/* Main content area */}
            <div
              ref={containerRef}
              className="relative flex-1 overflow-hidden min-h-0"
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
                        setViewerError(null);
                      }}
                      onLoadError={(err) => {
                        setNumPages(0);
                        console.error("PDF viewer load error:", err);
                        setViewerError(
                          "We couldn’t load the manual in fullscreen. Try opening the PDF directly."
                        );
                      }}
                    >
                      {viewerError ? (
                        <div className="w-full h-full flex flex-col items-center justify-center px-6 text-center">
                          <p className="text-sm text-muted-foreground">{viewerError}</p>
                          <div className="mt-4 flex items-center justify-center gap-2">
                            <Button
                              variant="secondary"
                              onClick={() => {
                                setViewerError(null);
                                setIsPlaying(false);
                                setPage(1);
                              }}
                            >
                              Retry
                            </Button>
                            <Button variant="outline" asChild>
                              <a href={fileUrl} target="_blank" rel="noreferrer">
                                Open PDF
                              </a>
                            </Button>
                          </div>
                        </div>
                      ) : (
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
                              className="max-h-[calc(100dvh-280px)] overflow-hidden"
                              scale={1.15}
                            />
                          </motion.div>
                        </AnimatePresence>
                      )}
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

            {/* Thumbnail Strip */}
            <div className="shrink-0 border-t border-border/60 bg-background/80 backdrop-blur">
              <div className="px-4 py-3">
                <ScrollArea className="w-full">
                  <div 
                    ref={thumbnailContainerRef}
                    className="flex gap-2 pb-2"
                  >
                    {thumbnailPages.map((pageNum) => (
                      <button
                        key={pageNum}
                        ref={(el) => { thumbnailRefs.current[pageNum - 1] = el; }}
                        onClick={() => goToPage(pageNum)}
                        className={`relative shrink-0 rounded-lg overflow-hidden border-2 transition-all duration-200 hover:border-primary/60 ${
                          page === pageNum 
                            ? "border-primary ring-2 ring-primary/30 scale-105" 
                            : "border-border/40 opacity-70 hover:opacity-100"
                        }`}
                        aria-label={`Go to slide ${pageNum}`}
                      >
                        <div className="w-16 h-12 md:w-20 md:h-14 bg-muted flex items-center justify-center overflow-hidden">
                          <Document file={fileUrl} loading={null}>
                            <Page
                              pageNumber={pageNum}
                              renderAnnotationLayer={false}
                              renderTextLayer={false}
                              width={80}
                              className="pointer-events-none"
                            />
                          </Document>
                        </div>
                        {/* Page number badge */}
                        <div className={`absolute bottom-0.5 right-0.5 text-[10px] px-1 rounded ${
                          page === pageNum 
                            ? "bg-primary text-primary-foreground" 
                            : "bg-background/80 text-muted-foreground"
                        }`}>
                          {pageNum}
                        </div>
                      </button>
                    ))}
                  </div>
                  <ScrollBar orientation="horizontal" />
                </ScrollArea>
              </div>
              
              {/* Keyboard hints */}
              <div className="px-4 pb-3 text-xs text-muted-foreground flex items-center justify-center gap-2">
                <span className="hidden md:inline">Use</span>
                <kbd className="px-1.5 py-0.5 rounded bg-muted text-muted-foreground">←</kbd>
                <kbd className="px-1.5 py-0.5 rounded bg-muted text-muted-foreground">→</kbd>
                <span className="hidden md:inline">to navigate • Space to play/pause</span>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
