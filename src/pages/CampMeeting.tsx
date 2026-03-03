import { useState, useEffect, useCallback, useRef } from "react";
import { Document, Page, pdfjs } from "react-pdf";

pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar, Clock, MapPin, Users, Music, BookOpen, Flame,
  Download, Tent, Sunrise, Sun, Sunset,
  Swords, Shield, Zap, Mountain, ChevronDown, CheckCircle2,
  Loader2, Eye, ChevronLeft, ChevronRight, Maximize, Minimize, Info
} from "lucide-react";
import { MainLayout } from "@/components/layout/MainLayout";
import { CountdownTimer } from "@/components/CountdownTimer";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { CamperProfileForm } from "@/components/camp/CamperProfileForm";
import { CamperLookup } from "@/components/camp/CamperLookup";
import campFlier from "@/assets/advance-camp-flier.jpg";

// Camp Meeting: March 20, 2026, 4:00 PM WAT
const CAMP_DATE = new Date("2026-03-20T16:00:00+01:00");

const GOOGLE_FORM_URL = "https://docs.google.com/forms/d/e/1FAIpQLSeA8ie2ROOH0XO88QtBVKG245Ocb-wWzv8bP-JRwyZNeIdsCg/viewform?usp=send_form";
const GOOGLE_FORM_EMBED_URL = "https://docs.google.com/forms/d/e/1FAIpQLSeA8ie2ROOH0XO88QtBVKG245Ocb-wWzv8bP-JRwyZNeIdsCg/viewform?embedded=true";

const branches = [
  { label: "Lagos (Maryland)", slug: "lagos" },
  { label: "UI, Ibadan", slug: "ui" },
  { label: "Bodija, Ibadan", slug: "bodija" },
  { label: "Ring Road, Ibadan", slug: "ring-road" },
  { label: "Ago-Iwoye", slug: "ago-iwoye" },
  { label: "Ekiti", slug: "ekiti" },
];

const scheduleData = [
  {
    day: "Friday",
    date: "March 20",
    icon: Sunrise,
    items: ["Arrival & Check-in", "Opening Session", "Orientation & Team Formation", "Night of Worship"],
  },
  {
    day: "Saturday",
    date: "March 21",
    icon: Sun,
    items: ["Morning Devotion", "Main Sessions & Workshops", "Team Activities & Challenges", "Evening Rally"],
  },
  {
    day: "Sunday",
    date: "March 22",
    icon: Sunset,
    items: ["Morning Prayer", "Commissioning Service", "Closing Ceremony", "Departure"],
  },
];

const expectations = [
  { icon: Music, title: "Intense Worship", description: "Powerful worship sessions to set the atmosphere for encounter." },
  { icon: BookOpen, title: "The Word", description: "Life-changing teachings from the ADVANCE manual and beyond." },
  { icon: Users, title: "Cross-Campus Fellowship", description: "Mixed teams ensuring deep connections across all branches." },
  { icon: Swords, title: "Team Challenges", description: "Fun, competitive activities that build bonds and camaraderie." },
];

const themeHighlights = [
  {
    icon: Shield,
    title: "Identity Verification",
    description: "Discover the difference between the Moses Generation and the Joshua Generation — and step into your true identity.",
  },
  {
    icon: Zap,
    title: "R.E.F.I.R.E. Framework",
    description: "Re-align, Engage, Focus, Ignite, Restore, Execute — the pathway to advancing with purpose.",
  },
  {
    icon: Mountain,
    title: "The Mandate",
    description: "\"Every place that the sole of your foot shall tread upon, that have I given unto you.\" — Joshua 1:3",
  },
];

interface TeamMember {
  id: string;
  name: string;
  branch_id: string;
  branch_name?: string;
}

interface Team {
  id: string;
  name: string;
  max_members: number;
  members: TeamMember[];
}

const CampMeeting = () => {
  const [playerName, setPlayerName] = useState("");
  const [selectedBranch, setSelectedBranch] = useState("");
  const [assignedTeam, setAssignedTeam] = useState<Team | null>(null);
  const [isJoining, setIsJoining] = useState(false);
  const [allBranches, setAllBranches] = useState<{ id: string; name: string; slug: string }[]>([]);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [numPages, setNumPages] = useState<number | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [containerSize, setContainerSize] = useState({ width: 600, height: 400 });
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const dialogContentRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef(0);
  const resizeRaf = useRef(0);
  const pageAspectRatio = useRef(9 / 16); // default landscape, updated on load

  const onDocumentLoadSuccess = useCallback(async (pdf: { numPages: number; getPage: (n: number) => Promise<{ getViewport: (opts: { scale: number }) => { width: number; height: number } }> }) => {
    setNumPages(pdf.numPages);
    setCurrentPage(1);
    // Detect actual page aspect ratio from first page
    try {
      const page = await pdf.getPage(1);
      const viewport = page.getViewport({ scale: 1 });
      pageAspectRatio.current = viewport.height / viewport.width;
      // Trigger resize recalculation
      if (containerRef.current) {
        const { width, height } = containerRef.current.getBoundingClientRect();
        if (width > 0 && height > 0) {
          const pageH = width * pageAspectRatio.current;
          if (pageH <= height) {
            setContainerSize({ width, height: pageH });
          } else {
            setContainerSize({ width: height / pageAspectRatio.current, height });
          }
        }
      }
    } catch {}
  }, []);

  const goToPrevPage = useCallback(() => setCurrentPage((p) => Math.max(1, p - 1)), []);
  const goToNextPage = useCallback(() => setCurrentPage((p) => Math.min(numPages || p, p + 1)), [numPages]);

  // ResizeObserver for dynamic sizing (throttled with rAF)
  useEffect(() => {
    const container = containerRef.current;
    if (!container || !previewOpen) return;
    const observer = new ResizeObserver((entries) => {
      cancelAnimationFrame(resizeRaf.current);
      resizeRaf.current = requestAnimationFrame(() => {
        for (const entry of entries) {
          const { width, height } = entry.contentRect;
          if (width <= 0 || height <= 0) return;
          const ratio = pageAspectRatio.current;
          const pageHeight = width * ratio;
          if (pageHeight <= height) {
            setContainerSize({ width, height: pageHeight });
          } else {
            setContainerSize({ width: height / ratio, height });
          }
        }
      });
    });
    observer.observe(container);
    return () => { observer.disconnect(); cancelAnimationFrame(resizeRaf.current); };
  }, [previewOpen]);

  // Keyboard navigation
  useEffect(() => {
    if (!previewOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") goToPrevPage();
      else if (e.key === "ArrowRight") goToNextPage();
      else if (e.key === "Escape" && isFullscreen) {
        document.exitFullscreen?.();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [previewOpen, goToPrevPage, goToNextPage, isFullscreen]);

  // Fullscreen change listener
  useEffect(() => {
    const handler = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", handler);
    return () => document.removeEventListener("fullscreenchange", handler);
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      dialogContentRef.current?.requestFullscreen?.();
    } else {
      document.exitFullscreen?.();
    }
  }, []);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  }, []);

  const handleTouchEnd = useCallback((e: React.TouchEvent) => {
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) {
      if (diff > 0) goToNextPage();
      else goToPrevPage();
    }
  }, [goToNextPage, goToPrevPage]);

  useEffect(() => {
    const fetchBranches = async () => {
      const { data } = await supabase.from("branches_public").select("id, name, slug");
      if (data) setAllBranches(data.filter((b): b is { id: string; name: string; slug: string } => !!b.id && !!b.name && !!b.slug));
    };
    fetchBranches();
  }, []);

  const handleJoinTeam = async () => {
    if (!playerName.trim() || !selectedBranch) {
      toast({ title: "Please enter your name and select your campus", variant: "destructive" });
      return;
    }

    const branch = allBranches.find((b) => b.slug === selectedBranch);
    if (!branch) return;

    setIsJoining(true);
    try {
      // Fetch all teams with their members
      const { data: teams } = await supabase.from("camp_teams").select("id, name, max_members");
      const { data: members } = await supabase.from("camp_team_members").select("id, team_id, name, branch_id");

      if (!teams || !members) throw new Error("Could not fetch teams");

      // Build team map with member counts
      const teamMap = teams.map((t) => {
        const teamMembers = members.filter((m) => m.team_id === t.id);
        const sameBranchCount = teamMembers.filter((m) => m.branch_id === branch.id).length;
        return { ...t, members: teamMembers, sameBranchCount, totalMembers: teamMembers.length };
      });

      // Filter to teams that are not full
      const available = teamMap.filter((t) => t.totalMembers < t.max_members);
      if (available.length === 0) {
        toast({ title: "All teams are full!", description: "Please contact the organizing team.", variant: "destructive" });
        setIsJoining(false);
        return;
      }

      // Sort: least same-branch members first, then least total members
      available.sort((a, b) => a.sameBranchCount - b.sameBranchCount || a.totalMembers - b.totalMembers);
      const bestTeam = available[0];

      // Insert member
      const { error } = await supabase.from("camp_team_members").insert({
        team_id: bestTeam.id,
        name: playerName.trim(),
        branch_id: branch.id,
      });

      if (error) throw error;

      // Re-fetch team members to show updated list
      const { data: updatedMembers } = await supabase
        .from("camp_team_members")
        .select("id, name, branch_id")
        .eq("team_id", bestTeam.id);

      const enrichedMembers = (updatedMembers || []).map((m) => ({
        ...m,
        branch_name: allBranches.find((b) => b.id === m.branch_id)?.name || "Unknown",
      }));

      setAssignedTeam({
        id: bestTeam.id,
        name: bestTeam.name,
        max_members: bestTeam.max_members,
        members: enrichedMembers,
      });

      toast({ title: `Welcome to ${bestTeam.name}! 🎉` });
    } catch (err: any) {
      toast({ title: "Error joining team", description: err.message, variant: "destructive" });
    } finally {
      setIsJoining(false);
    }
  };

  return (
    <MainLayout>
      {/* HERO */}
      <section className="relative min-h-[100vh] flex items-center justify-center overflow-hidden bg-background">
        {/* Animated Orbs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <motion.div
            className="absolute -top-40 -right-40 w-[400px] h-[400px] rounded-full bg-primary/20 blur-[120px]"
            animate={{ scale: [1, 1.3, 1], opacity: [0.3, 0.5, 0.3], x: [0, 50, 0], y: [0, -30, 0] }}
            transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            className="absolute -bottom-40 -left-40 w-[500px] h-[500px] rounded-full bg-accent/15 blur-[120px]"
            animate={{ scale: [1.2, 1, 1.2], opacity: [0.4, 0.2, 0.4] }}
            transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            className="absolute top-1/2 right-1/3 w-[300px] h-[300px] rounded-full bg-secondary/15 blur-[100px]"
            animate={{ scale: [1, 1.2, 1], opacity: [0.2, 0.4, 0.2], rotate: [0, 180, 360] }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          />
          {/* Floating particles */}
          {[...Array(6)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-2 h-2 rounded-full bg-highlight/40"
              style={{ left: `${10 + i * 15}%`, top: `${15 + (i % 3) * 25}%` }}
              animate={{ y: [0, -30, 0], opacity: [0.4, 0.8, 0.4], scale: [1, 1.5, 1] }}
              transition={{ duration: 3 + i * 0.5, repeat: Infinity, delay: i * 0.3, ease: "easeInOut" }}
            />
          ))}
        </div>

        <div className="container mx-auto px-4 relative z-10">
          <div className="flex flex-col lg:flex-row items-center gap-8 lg:gap-12">
            {/* Left: Flier Image */}
            <motion.div
              className="w-full max-w-sm lg:max-w-md flex-shrink-0"
              initial={{ opacity: 0, x: -40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
            >
              <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-primary/20">
                <img src={campFlier} alt="ADVANCE Camp Meeting 2026 Flier" className="w-full h-auto" />
                <div className="absolute inset-0 bg-gradient-to-t from-background/40 to-transparent" />
              </div>
            </motion.div>

            {/* Right: Info */}
            <motion.div
              className="text-center lg:text-left flex-1"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1 }}
            >
              <motion.div
                className="inline-flex items-center gap-2 mb-4"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
              >
                <span className="px-4 py-2 rounded-full glass-card text-accent text-sm font-semibold flex items-center gap-2 border border-accent/30">
                  <Flame className="h-4 w-4 animate-pulse" />
                  The Discovery Global | Camp Meeting 2026
                </span>
              </motion.div>

              <h1 className="text-5xl sm:text-6xl md:text-7xl font-display font-bold tracking-tight leading-[1.1] mb-4">
                <motion.span
                  className="text-primary block"
                  initial={{ opacity: 0, x: -50 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4, type: "spring" }}
                >
                  ADVANCE
                </motion.span>
                <motion.span
                  className="text-foreground block text-3xl sm:text-4xl"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.6 }}
                >
                  Camp Meeting 2026
                </motion.span>
              </h1>

              <motion.p
                className="text-lg text-muted-foreground mb-6 max-w-lg mx-auto lg:mx-0"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.7 }}
              >
                The Joshua Generation rises. Three days of encounter, identity, and advancement.
              </motion.p>

              {/* Details Grid */}
              <motion.div
                className="grid grid-cols-2 gap-3 mb-6 max-w-md mx-auto lg:mx-0"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
              >
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4 text-primary" />
                  <span>Fri 20 – Sun 22 March</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4 text-primary" />
                  <span>Faith Foundation, Ibadan</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="h-4 w-4 text-primary" />
                  <span>4:00 PM (Friday)</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Tent className="h-4 w-4 text-primary" />
                  <span>Reg Fee: ₦10,000</span>
                </div>
              </motion.div>

              {/* Countdown */}
              <motion.div
                className="mb-6"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1 }}
              >
                <CountdownTimer targetDate={CAMP_DATE} />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.2 }}
              >
                <Button
                  size="lg"
                  className="text-lg px-8 gap-2"
                  onClick={() => document.getElementById("register")?.scrollIntoView({ behavior: "smooth" })}
                >
                  Register Now <ChevronDown className="h-5 w-5" />
                </Button>
              </motion.div>
            </motion.div>
          </div>

          {/* Scroll indicator */}
          <motion.div
            className="absolute bottom-8 left-1/2 -translate-x-1/2"
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <ChevronDown className="h-6 w-6 text-muted-foreground" />
          </motion.div>
        </div>
      </section>

      {/* THEME OVERVIEW */}
      <section className="py-20 bg-muted/30 relative overflow-hidden">
        <div className="absolute inset-0 opacity-5 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMjAiIGN5PSIyMCIgcj0iMSIgZmlsbD0iY3VycmVudENvbG9yIi8+PC9zdmc+')] pointer-events-none" />
        <div className="container mx-auto px-4">
          <motion.div
            className="text-center mb-12"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <span className="text-primary font-semibold text-sm uppercase tracking-wider">Theme</span>
            <h2 className="text-3xl md:text-4xl font-display font-bold mt-2">
              The Joshua Generation
            </h2>
            <p className="text-muted-foreground mt-3 max-w-2xl mx-auto">
              A generation that doesn't just inherit promises — they possess territories. This camp meeting is your commissioning.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {themeHighlights.map((item, i) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
              >
                <Card className="h-full bg-card/60 backdrop-blur-md border-primary/10 hover:border-primary/30 transition-colors">
                  <CardContent className="p-6 text-center">
                    <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                      <item.icon className="h-7 w-7 text-primary" />
                    </div>
                    <h3 className="font-display font-bold text-lg mb-2">{item.title}</h3>
                    <p className="text-sm text-muted-foreground">{item.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* WHAT TO EXPECT */}
      <section className="py-20 relative overflow-hidden">
        <div className="container mx-auto px-4">
          <motion.div
            className="text-center mb-12"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <span className="text-primary font-semibold text-sm uppercase tracking-wider">Experience</span>
            <h2 className="text-3xl md:text-4xl font-display font-bold mt-2">What to Expect</h2>
          </motion.div>

          {/* Expectation Cards */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-16 max-w-5xl mx-auto">
            {expectations.map((item, i) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <Card className="h-full bg-card/60 backdrop-blur-md border-primary/10 hover:border-primary/30 transition-all hover:shadow-lg hover:shadow-primary/5">
                  <CardContent className="p-6 text-center">
                    <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mx-auto mb-3">
                      <item.icon className="h-6 w-6 text-primary" />
                    </div>
                    <h3 className="font-semibold mb-1">{item.title}</h3>
                    <p className="text-sm text-muted-foreground">{item.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* Schedule */}
          <motion.div
            className="text-center mb-8"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            <h3 className="text-2xl font-display font-bold">3-Day Schedule</h3>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {scheduleData.map((day, i) => (
              <motion.div
                key={day.day}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
              >
                <Card className="h-full bg-card/60 backdrop-blur-md border-primary/10">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <day.icon className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <h4 className="font-display font-bold">{day.day}</h4>
                        <p className="text-xs text-muted-foreground">{day.date}</p>
                      </div>
                    </div>
                    <ul className="space-y-2">
                      {day.items.map((item) => (
                        <li key={item} className="flex items-center gap-2 text-sm">
                          <CheckCircle2 className="h-4 w-4 text-primary/70 flex-shrink-0" />
                          <span className="text-muted-foreground">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CAMP MANUAL DOWNLOAD */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <motion.div
            className="max-w-2xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <Card className="bg-card/60 backdrop-blur-md border-primary/20 overflow-hidden">
              <CardContent className="p-8 flex flex-col sm:flex-row items-center gap-6">
                <div className="w-16 h-16 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <BookOpen className="h-8 w-8 text-primary" />
                </div>
                <div className="text-center sm:text-left flex-1">
                  <h3 className="text-xl font-display font-bold mb-1">ADVANCE Camp Manual</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Download the full camp manual — includes the Joshua Generation framework, R.E.F.I.R.E. model, session guides, and more.
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <Button onClick={() => setPreviewOpen(true)} variant="outline" className="gap-2">
                      <Eye className="h-4 w-4" /> Preview Manual
                    </Button>
                    <Button asChild className="gap-2">
                      <a href="/downloads/advance-camp-manual.pdf" download>
                        <Download className="h-4 w-4" /> Download Manual (PDF)
                      </a>
                    </Button>
                  </div>
                </div>

                {/* PDF Slideshow Dialog */}
                <Dialog open={previewOpen} onOpenChange={(open) => { setPreviewOpen(open); if (!open) setCurrentPage(1); }}>
                  <DialogContent
                    ref={dialogContentRef}
                    className="max-w-5xl w-[96vw] h-[90vh] flex flex-col p-0 gap-0 overflow-hidden"
                  >
                    {/* Header bar */}
                    <div className="flex items-center justify-between px-4 py-3 border-b border-border/50 flex-shrink-0">
                      <DialogHeader className="p-0">
                        <DialogTitle className="text-base">ADVANCE Camp Manual</DialogTitle>
                      </DialogHeader>
                      <div className="flex items-center gap-2">
                        <Button asChild variant="ghost" size="sm" className="gap-1.5 text-xs">
                          <a href="/downloads/advance-camp-manual.pdf" download>
                            <Download className="h-3.5 w-3.5" /> Download
                          </a>
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={toggleFullscreen}>
                          {isFullscreen ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
                        </Button>
                      </div>
                    </div>

                    {/* Slide viewer with overlay controls */}
                    <div
                      ref={containerRef}
                      className="flex-1 min-h-0 relative flex items-center justify-center bg-muted/20 group select-none"
                      onTouchStart={handleTouchStart}
                      onTouchEnd={handleTouchEnd}
                    >
                      <Document
                        file="/downloads/advance-camp-manual.pdf"
                        onLoadSuccess={onDocumentLoadSuccess}
                        loading={
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Loader2 className="h-5 w-5 animate-spin" /> Loading manual…
                          </div>
                        }
                      >
                        <AnimatePresence mode="wait">
                          <motion.div
                            key={currentPage}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                          >
                            <Page
                              pageNumber={currentPage}
                              width={containerSize.width}
                              renderTextLayer={false}
                              renderAnnotationLayer={false}
                            />
                          </motion.div>
                        </AnimatePresence>
                      </Document>

                      {/* Overlay prev button */}
                      <button
                        onClick={goToPrevPage}
                        disabled={currentPage <= 1}
                        className="absolute left-2 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-background/70 backdrop-blur-sm border border-border/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 disabled:opacity-0 hover:bg-background/90 z-10"
                        aria-label="Previous page"
                      >
                        <ChevronLeft className="h-5 w-5" />
                      </button>

                      {/* Overlay next button */}
                      <button
                        onClick={goToNextPage}
                        disabled={currentPage >= (numPages || 1)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-background/70 backdrop-blur-sm border border-border/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 disabled:opacity-0 hover:bg-background/90 z-10"
                        aria-label="Next page"
                      >
                        <ChevronRight className="h-5 w-5" />
                      </button>

                      {/* Page counter pill */}
                      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-background/70 backdrop-blur-sm border border-border/50 text-xs text-muted-foreground z-10">
                        {currentPage} / {numPages ?? "…"}
                      </div>
                    </div>

                    {/* Progress bar */}
                    <div className="h-1 bg-muted flex-shrink-0">
                      <motion.div
                        className="h-full bg-primary"
                        initial={false}
                        animate={{ width: numPages ? `${(currentPage / numPages) * 100}%` : "0%" }}
                        transition={{ duration: 0.3, ease: "easeOut" }}
                      />
                    </div>
                  </DialogContent>
                </Dialog>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* GOOGLE FORM REGISTRATION */}
      <section className="py-20 relative overflow-hidden" id="register">
        <div className="container mx-auto px-4">
          <motion.div
            className="text-center mb-10"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <span className="text-primary font-semibold text-sm uppercase tracking-wider">Step 1</span>
            <h2 className="text-3xl md:text-4xl font-display font-bold mt-2">Register for Camp</h2>
            <p className="text-muted-foreground mt-3 max-w-xl mx-auto">
              Fill out the registration form below. Once done, click "Next Step" to complete your camp profile.
            </p>
          </motion.div>

          <motion.div
            className="max-w-3xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <Card className="bg-card/60 backdrop-blur-md border-primary/30 overflow-hidden">
              <CardContent className="p-2">
                <div className="flex items-center gap-2 px-2 py-2 mb-2 rounded-md bg-muted/50 text-muted-foreground text-sm">
                  <Info className="h-4 w-4 shrink-0" />
                  <span>You may need to sign in with Google to upload your payment receipt.</span>
                </div>
                <div className="relative rounded-lg overflow-hidden">
                  {!iframeLoaded && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-card z-10">
                      <Loader2 className="h-8 w-8 animate-spin text-primary" />
                      <p className="text-muted-foreground text-sm">Loading registration form…</p>
                    </div>
                  )}
                  <iframe
                    src={GOOGLE_FORM_EMBED_URL}
                    width="100%"
                    height="1100"
                    className="border-0 w-full rounded-lg"
                    title="ADVANCE Camp Registration Form"
                    loading="lazy"
                    onLoad={() => setIframeLoaded(true)}
                  >
                    Loading…
                  </iframe>
                </div>
              </CardContent>
            </Card>

            <motion.div
              className="text-center mt-6"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
            >
              <Button
                size="lg"
                className="text-lg px-8 gap-2"
                onClick={() => document.getElementById("camp-profile")?.scrollIntoView({ behavior: "smooth" })}
              >
                I've Completed Registration — Next Step <ChevronDown className="h-5 w-5" />
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* CAMP PROFILE */}
      <section className="py-20 bg-muted/30 relative overflow-hidden" id="camp-profile">
        <div className="container mx-auto px-4">
          <motion.div
            className="text-center mb-12"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <span className="text-primary font-semibold text-sm uppercase tracking-wider">Step 2</span>
            <h2 className="text-3xl md:text-4xl font-display font-bold mt-2">Complete Your Camp Profile</h2>
            <p className="text-muted-foreground mt-3 max-w-xl mx-auto">
              Fill out your details so we can assign you to a dorm room, activity team, and connect you with peers in your industry.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <CamperProfileForm />
          </motion.div>

          <motion.div
            className="mt-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <CamperLookup />
          </motion.div>
        </div>
      </section>

      {/* REGISTRATION CTA */}
      <section className="py-20 bg-muted/30 relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <motion.div
            className="absolute top-0 left-1/4 w-[300px] h-[300px] rounded-full bg-primary/10 blur-[100px]"
            animate={{ scale: [1, 1.3, 1], opacity: [0.2, 0.4, 0.2] }}
            transition={{ duration: 8, repeat: Infinity }}
          />
        </div>
        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            className="text-center max-w-2xl mx-auto"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <Flame className="h-10 w-10 text-primary mx-auto mb-4" />
            <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">
              Ready to ADVANCE?
            </h2>
            <p className="text-muted-foreground mb-4">
              Join hundreds of young people across all Discovery campuses for 3 days of encounter, identity, and advancement.
            </p>
            <div className="flex flex-wrap justify-center gap-4 text-sm text-muted-foreground mb-8">
              <span className="flex items-center gap-1"><Calendar className="h-4 w-4 text-primary" /> March 20-22, 2026</span>
              <span className="flex items-center gap-1"><MapPin className="h-4 w-4 text-primary" /> Faith Foundation, Ibadan</span>
              <span className="flex items-center gap-1"><Tent className="h-4 w-4 text-primary" /> ₦10,000</span>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button
                size="lg"
                className="text-lg px-8 gap-2"
                onClick={() => document.getElementById("register")?.scrollIntoView({ behavior: "smooth" })}
              >
                Register Now <ChevronDown className="h-5 w-5" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="gap-2"
                onClick={() => document.getElementById("camp-profile")?.scrollIntoView({ behavior: "smooth" })}
              >
                <Users className="h-5 w-5" /> Complete Camp Profile
              </Button>
            </div>
          </motion.div>
        </div>
      </section>
    </MainLayout>
  );
};

export default CampMeeting;
