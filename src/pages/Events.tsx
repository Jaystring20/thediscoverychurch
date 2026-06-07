import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { format, parseISO, isSameDay } from "date-fns";
import { Calendar, MapPin, Clock, Users, Video, Check, Sparkles, Filter, ArrowRight, History, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { trackViewContent } from "@/hooks/useMetaPixel";
import { useAuth } from "@/contexts/AuthContext";
import { useBranch } from "@/contexts/BranchContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { MainLayout } from "@/components/layout/MainLayout";
import type { Tables } from "@/integrations/supabase/types";
import eventsConference from "@/assets/events-conference.jpg";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Event = Tables<"events"> & {
  branches?: { name: string } | null;
  rsvpCount?: number;
};

const isCampMeetingEvent = (title: string) => title.toLowerCase().includes('camp meeting');
const isAnniversaryEvent = (title: string) => title.toLowerCase().includes('anniversary');

const getSpecialEventLink = (title: string) => {
  if (isCampMeetingEvent(title)) return '/camp-meeting';
  if (isAnniversaryEvent(title)) return '/anniversary';
  return null;
};

const Events = () => {
  const { user } = useAuth();
  const { userBranch, allBranches } = useBranch();
  const { toast } = useToast();
  const [upcomingEvents, setUpcomingEvents] = useState<Event[]>([]);
  const [pastEvents, setPastEvents] = useState<Event[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [loading, setLoading] = useState(true);
  const [userRsvps, setUserRsvps] = useState<string[]>([]);
  const [rsvpLoading, setRsvpLoading] = useState<string | null>(null);
  const [branchFilter, setBranchFilter] = useState<string>("all");
  const [activeTab, setActiveTab] = useState("upcoming");

  useEffect(() => {
    fetchEvents();
    if (user) fetchUserRsvps();
    trackViewContent("Events Page", "Events");
  }, [user]);

  const fetchEvents = async () => {
    const now = new Date().toISOString();

    const [upcomingRes, pastRes] = await Promise.all([
      supabase
        .from("events")
        .select(`*, branches (name)`)
        .gte("start_date", now)
        .order("start_date"),
      supabase
        .from("events")
        .select(`*, branches (name)`)
        .lt("start_date", now)
        .order("start_date", { ascending: false }),
    ]);

    const addCounts = async (eventsData: any[] | null) => {
      if (!eventsData) return [];
      return Promise.all(
        eventsData.map(async (event) => {
          const { data: countData } = await supabase.rpc("get_event_rsvp_count", { event_uuid: event.id });
          return { ...event, rsvpCount: countData || 0 };
        })
      );
    };

    const [upcoming, past] = await Promise.all([
      addCounts(upcomingRes.data),
      addCounts(pastRes.data),
    ]);

    setUpcomingEvents(upcoming);
    setPastEvents(past);
    setLoading(false);
  };

  const fetchUserRsvps = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("event_rsvps")
      .select("event_id")
      .eq("user_id", user.id);
    if (data) setUserRsvps(data.map((r) => r.event_id));
  };

  const handleRsvp = async (eventId: string) => {
    if (!user) {
      toast({ title: "Sign in required", description: "Please sign in to RSVP", variant: "destructive" });
      return;
    }
    setRsvpLoading(eventId);
    const isRsvped = userRsvps.includes(eventId);

    if (isRsvped) {
      const { error } = await supabase.from("event_rsvps").delete().eq("event_id", eventId).eq("user_id", user.id);
      if (!error) {
        setUserRsvps(userRsvps.filter((id) => id !== eventId));
        toast({ title: "RSVP cancelled" });
      }
    } else {
      const { error } = await supabase.from("event_rsvps").insert({ event_id: eventId, user_id: user.id });
      if (!error) {
        setUserRsvps([...userRsvps, eventId]);
        toast({ title: "You're going!", description: "Event added to your calendar" });
      }
    }
    setRsvpLoading(null);
  };

  const currentEvents = activeTab === "upcoming" ? upcomingEvents : pastEvents;
  const eventDates = currentEvents.map((e) => parseISO(e.start_date));

  const filteredEvents = currentEvents
    .filter((e) => !selectedDate || isSameDay(parseISO(e.start_date), selectedDate))
    .filter((e) => branchFilter === "all" || e.branch_id === branchFilter)
    .sort((a, b) => {
      if (userBranch) {
        const aIsUserBranch = a.branch_id === userBranch.id;
        const bIsUserBranch = b.branch_id === userBranch.id;
        if (aIsUserBranch && !bIsUserBranch) return -1;
        if (!aIsUserBranch && bIsUserBranch) return 1;
      }
      return 0;
    });

  const featuredEvents = upcomingEvents.filter((e) => e.is_featured);

  return (
    <MainLayout>
      {/* Featured Upcoming Event Banner */}
      {featuredEvents.length > 0 && (() => {
        const bannerEvent = featuredEvents[0];
        const bannerLink = getSpecialEventLink(bannerEvent.title) || `/events/${bannerEvent.id}`;
        return (
          <section className="bg-gradient-to-r from-primary/20 via-accent/20 to-primary/20 border-b border-primary/20">
            <div className="container mx-auto px-4 py-4">
              <Link to={bannerLink}>
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex flex-col sm:flex-row items-center justify-between gap-4 cursor-pointer group"
                >
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/20 border border-primary/30">
                      <Sparkles className="w-4 h-4 text-primary" />
                      <span className="text-sm font-medium text-primary">Featured Event</span>
                    </span>
                    <p className="text-sm md:text-base text-foreground">
                      <span className="font-semibold">{bannerEvent.title.toUpperCase()}</span>
                      <span className="hidden md:inline text-muted-foreground"> — {format(parseISO(bannerEvent.start_date), 'MMM d, yyyy')}</span>
                    </p>
                  </div>
                  <Button size="sm" variant="outline" className="rounded-full group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                    Learn More <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                </motion.div>
              </Link>
            </div>
          </section>
        );
      })()}

      <div className="min-h-screen bg-background">
        {/* Hero Header */}
        <section className="relative py-24 overflow-hidden">
          <div className="absolute inset-0">
            <img src={eventsConference} alt="Events conference" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-b from-background/90 via-background/70 to-background" />
          </div>
          <motion.div
            className="absolute top-20 left-20 w-64 h-64 rounded-full bg-accent/20 blur-[80px]"
            animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
            transition={{ duration: 8, repeat: Infinity }}
          />
          <motion.div
            className="absolute bottom-20 right-20 w-48 h-48 rounded-full bg-primary/20 blur-[60px]"
            animate={{ scale: [1.2, 1, 1.2], opacity: [0.4, 0.2, 0.4] }}
            transition={{ duration: 10, repeat: Infinity }}
          />
          <div className="container mx-auto px-4 relative z-10">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center max-w-3xl mx-auto">
              <motion.span
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card text-primary text-sm font-semibold mb-6"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring" }}
              >
                <Sparkles className="h-4 w-4" />
                What's Happening
              </motion.span>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold mb-6">
                <span className="gradient-text">Events</span>
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
                Join us for worship services, conferences, outreaches, and community gatherings
              </p>
            </motion.div>
          </div>
        </section>

        {/* Featured Events */}
        {featuredEvents.length > 0 && (
          <section className="py-8 border-b border-border/50">
            <div className="container mx-auto px-4">
              <h2 className="text-2xl font-display font-bold mb-6 flex items-center gap-2">
                <span className="w-2 h-8 bg-gradient-to-b from-accent to-primary rounded-full" />
                Featured Events
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {featuredEvents.slice(0, 3).map((event, index) => {
                  const specialLink = getSpecialEventLink(event.title);
                  const cardLink = specialLink || `/events/${event.id}`;

                  return (
                    <motion.div
                      key={event.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <Link
                        to={cardLink}
                        className="relative rounded-2xl overflow-hidden group hover-lift block cursor-pointer"
                      >
                        <div className="absolute inset-0 bg-gradient-to-br from-primary via-secondary to-accent opacity-90" />
                        <div className="absolute inset-0 glass-morphism opacity-30" />
                        <div className="relative p-6 text-primary-foreground">
                          <div className="flex items-center gap-2 mb-3">
                            <Badge className="glass-card text-primary-foreground border-primary-foreground/30">Featured</Badge>
                            {isAnniversaryEvent(event.title) && (
                              <Badge className="bg-highlight/20 text-highlight border-highlight/30">
                                <Sparkles className="h-3 w-3 mr-1" />
                                Special Event
                              </Badge>
                            )}
                            {isCampMeetingEvent(event.title) && (
                              <Badge className="bg-accent/20 text-accent border-accent/30">
                                <Sparkles className="h-3 w-3 mr-1" />
                                Camp Meeting
                              </Badge>
                            )}
                          </div>
                          <h3 className="text-xl font-display font-bold mb-2">{event.title}</h3>
                          <p className="text-sm opacity-90 line-clamp-2 mb-4">{event.description}</p>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4 text-sm">
                              <span className="flex items-center gap-1">
                                <Calendar className="h-4 w-4" />
                                {format(parseISO(event.start_date), "MMM d")}
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock className="h-4 w-4" />
                                {format(parseISO(event.start_date), "h:mm a")}
                              </span>
                            </div>
                            <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
                          </div>
                        </div>
                      </Link>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        <div className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Calendar Sidebar */}
            <div className="lg:col-span-1">
              <motion.div
                className="sticky top-24 glass-card-strong rounded-2xl p-4"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
              >
                <CalendarComponent
                  mode="single"
                  selected={selectedDate}
                  onSelect={setSelectedDate}
                  modifiers={{ hasEvent: eventDates }}
                  modifiersStyles={{
                    hasEvent: {
                      backgroundColor: "hsl(var(--primary) / 0.2)",
                      borderRadius: "50%",
                    },
                  }}
                  className="w-full"
                />
                <Button variant="ghost" className="w-full mt-2 rounded-xl" onClick={() => setSelectedDate(undefined)}>
                  Show All Dates
                </Button>
              </motion.div>

              {/* Branch Filter */}
              <motion.div
                className="sticky top-[420px] glass-card-strong rounded-2xl p-4 mt-4"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
              >
                <div className="flex items-center gap-2 mb-3">
                  <Filter className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium">Filter by Branch</span>
                </div>
                <Select value={branchFilter} onValueChange={setBranchFilter}>
                  <SelectTrigger className="rounded-xl">
                    <SelectValue placeholder="All branches" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Branches</SelectItem>
                    {allBranches.map((branch) => (
                      <SelectItem key={branch.id} value={branch.id}>
                        {branch.name} {userBranch?.id === branch.id && "(Your Branch)"}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </motion.div>
            </div>

            {/* Events List with Tabs */}
            <div className="lg:col-span-3">
              <Tabs value={activeTab} onValueChange={(val) => { setActiveTab(val); setSelectedDate(undefined); }}>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                  <h2 className="text-2xl font-display font-bold flex items-center gap-2">
                    <span className="w-2 h-8 bg-gradient-to-b from-primary to-secondary rounded-full" />
                    {selectedDate
                      ? `Events on ${format(selectedDate, "MMMM d, yyyy")}`
                      : activeTab === "upcoming" ? "Upcoming Events" : "Past Events"}
                  </h2>
                  <TabsList className="rounded-full bg-muted/50 backdrop-blur-sm">
                    <TabsTrigger value="upcoming" className="rounded-full data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                      <Calendar className="h-4 w-4 mr-2" />
                      Upcoming
                    </TabsTrigger>
                    <TabsTrigger value="past" className="rounded-full data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                      <History className="h-4 w-4 mr-2" />
                      Past
                    </TabsTrigger>
                  </TabsList>
                </div>

                <TabsContent value="upcoming">
                  {loading ? (
                    <div className="space-y-4">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="h-40 rounded-2xl glass-card animate-pulse" />
                      ))}
                    </div>
                  ) : filteredEvents.length === 0 ? (
                    <EmptyState selectedDate={selectedDate} message="Check back soon for upcoming events" />
                  ) : (
                    <div className="space-y-4">
                      {filteredEvents.map((event, index) => (
                        <EventCard
                          key={event.id}
                          event={event}
                          index={index}
                          isRsvped={userRsvps.includes(event.id)}
                          rsvpLoading={rsvpLoading}
                          onRsvp={handleRsvp}
                          isPast={false}
                        />
                      ))}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="past">
                  {loading ? (
                    <div className="space-y-4">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="h-40 rounded-2xl glass-card animate-pulse" />
                      ))}
                    </div>
                  ) : filteredEvents.length === 0 ? (
                    <EmptyState selectedDate={selectedDate} message="No past events found" />
                  ) : (
                    <div className="space-y-4">
                      {filteredEvents.map((event, index) => (
                        <EventCard
                          key={event.id}
                          event={event}
                          index={index}
                          isRsvped={false}
                          rsvpLoading={null}
                          onRsvp={() => {}}
                          isPast={true}
                        />
                      ))}
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

const EmptyState = ({ selectedDate, message }: { selectedDate?: Date; message: string }) => (
  <motion.div className="text-center py-16 glass-card rounded-3xl" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
    <div className="w-20 h-20 rounded-full glass-card mx-auto mb-6 flex items-center justify-center">
      <Calendar className="h-10 w-10 text-muted-foreground" />
    </div>
    <h3 className="text-xl font-semibold mb-2">No events found</h3>
    <p className="text-muted-foreground">{selectedDate ? "No events on this date" : message}</p>
  </motion.div>
);

const EventCard = ({
  event,
  index,
  isRsvped,
  rsvpLoading,
  onRsvp,
  isPast,
}: {
  event: Event;
  index: number;
  isRsvped: boolean;
  rsvpLoading: string | null;
  onRsvp: (id: string) => void;
  isPast: boolean;
}) => {
  const rsvpCount = event.rsvpCount || 0;
  const specialLink = getSpecialEventLink(event.title);

  const cardLink = specialLink || `/events/${event.id}`;

  return (
    <Link to={cardLink} className="block">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.05 }}
        className={`glass-card-strong rounded-2xl p-6 hover-lift glow-border cursor-pointer ${isPast ? 'opacity-80' : ''}`}
      >
        <div className="flex flex-col md:flex-row md:items-center gap-6">
          {/* Date Badge */}
          <div className="flex-shrink-0 text-center">
            <div className="w-20 h-20 rounded-xl glass-card flex flex-col items-center justify-center">
              <span className="text-sm font-medium text-primary">
                {format(parseISO(event.start_date), "MMM")}
              </span>
              <span className="text-2xl font-display font-bold">
                {format(parseISO(event.start_date), "d")}
              </span>
            </div>
          </div>

          {/* Event Details */}
          <div className="flex-grow">
            <div className="flex items-start justify-between mb-2">
              <div>
                <h3 className="text-xl font-display font-bold group-hover:text-primary transition-colors flex items-center gap-2">
                  {event.title}
                  <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                </h3>
                <div className="flex flex-wrap gap-2 mt-1">
                  {isAnniversaryEvent(event.title) && (
                    <Badge className="bg-highlight/20 text-highlight border-highlight/30 rounded-full">
                      <Sparkles className="h-3 w-3 mr-1" />
                      3rd Anniversary
                    </Badge>
                  )}
                  {isCampMeetingEvent(event.title) && (
                    <Badge className="bg-accent/20 text-accent border-accent/30 rounded-full">
                      <Sparkles className="h-3 w-3 mr-1" />
                      Camp Meeting
                    </Badge>
                  )}
                  {isPast && (
                    <Badge variant="secondary" className="rounded-full">
                      <History className="h-3 w-3 mr-1" />
                      Past Event
                    </Badge>
                  )}
                  {event.branches?.name && (
                    <Badge variant="outline" className="rounded-full">{event.branches.name}</Badge>
                  )}
                  <Badge
                    variant="secondary"
                    className={`rounded-full ${
                      event.event_type === "online"
                        ? "bg-blue-500/10 text-blue-500"
                        : event.event_type === "hybrid"
                        ? "bg-purple-500/10 text-purple-500"
                        : ""
                    }`}
                  >
                    {event.event_type === "online" && <Video className="h-3 w-3 mr-1" />}
                    {event.event_type || "In-person"}
                  </Badge>
                </div>
              </div>
            </div>

            <p className="text-muted-foreground line-clamp-2 mb-3">{event.description}</p>

            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <Clock className="h-4 w-4 text-primary" />
                {format(parseISO(event.start_date), "h:mm a")}
              </span>
              {event.location && (
                <span className="flex items-center gap-1">
                  <MapPin className="h-4 w-4 text-primary" />
                  {event.location}
                </span>
              )}
              <span className="flex items-center gap-1">
                <Users className="h-4 w-4 text-primary" />
                {rsvpCount} attending
              </span>
            </div>
          </div>

          {/* Action Button */}
          <div className="flex-shrink-0">
            {specialLink ? (
              <Button
                className={`min-w-[120px] rounded-full ${isCampMeetingEvent(event.title) ? 'bg-accent text-accent-foreground hover:bg-accent/90' : 'bg-highlight text-highlight-foreground hover:bg-highlight/90'}`}
              >
                View Details
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            ) : (event as any).registration_url ? (
              <Button
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
                asChild
                className="min-w-[120px] rounded-full bg-primary text-primary-foreground hover:bg-primary/90"
              >
                <a href={(event as any).registration_url} target="_blank" rel="noopener noreferrer">
                  Register
                  <ArrowUpRight className="h-4 w-4 ml-2" />
                </a>
              </Button>
            ) : isPast ? (
              <Badge variant="outline" className="rounded-full px-4 py-2 text-muted-foreground">
                Completed
              </Badge>
            ) : (
              <Button
                variant={isRsvped ? "outline" : "default"}
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); onRsvp(event.id); }}
                disabled={rsvpLoading === event.id}
                className={`min-w-[120px] rounded-full ${isRsvped ? '' : 'glow-lime'}`}
              >
                {isRsvped ? (
                  <>
                    <Check className="h-4 w-4 mr-2" />
                    Going
                  </>
                ) : (
                  "RSVP"
                )}
              </Button>
            )}
          </div>
        </div>
      </motion.div>
    </Link>
  );
};

export default Events;
