import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { format, parseISO, isAfter, isSameDay } from "date-fns";
import { Calendar, MapPin, Clock, Users, Video, Check, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { useToast } from "@/hooks/use-toast";
import { MainLayout } from "@/components/layout/MainLayout";
import type { Tables } from "@/integrations/supabase/types";

type Event = Tables<"events"> & {
  branches?: { name: string } | null;
  rsvpCount?: number;
};

const Events = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [events, setEvents] = useState<Event[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [loading, setLoading] = useState(true);
  const [userRsvps, setUserRsvps] = useState<string[]>([]);
  const [rsvpLoading, setRsvpLoading] = useState<string | null>(null);

  useEffect(() => {
    fetchEvents();
    if (user) fetchUserRsvps();
  }, [user]);

  const fetchEvents = async () => {
    const { data: eventsData } = await supabase
      .from("events")
      .select(`*, branches (name)`)
      .gte("start_date", new Date().toISOString())
      .order("start_date");

    if (eventsData) {
      // Fetch RSVP counts using secure function
      const eventsWithCounts = await Promise.all(
        eventsData.map(async (event) => {
          const { data: countData } = await supabase
            .rpc("get_event_rsvp_count", { event_uuid: event.id });
          return { ...event, rsvpCount: countData || 0 };
        })
      );
      setEvents(eventsWithCounts);
    }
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
      toast({
        title: "Sign in required",
        description: "Please sign in to RSVP",
        variant: "destructive",
      });
      return;
    }

    setRsvpLoading(eventId);
    const isRsvped = userRsvps.includes(eventId);

    if (isRsvped) {
      const { error } = await supabase
        .from("event_rsvps")
        .delete()
        .eq("event_id", eventId)
        .eq("user_id", user.id);

      if (!error) {
        setUserRsvps(userRsvps.filter((id) => id !== eventId));
        toast({ title: "RSVP cancelled" });
      }
    } else {
      const { error } = await supabase.from("event_rsvps").insert({
        event_id: eventId,
        user_id: user.id,
      });

      if (!error) {
        setUserRsvps([...userRsvps, eventId]);
        toast({ title: "You're going!", description: "Event added to your calendar" });
      }
    }
    setRsvpLoading(null);
  };

  const eventDates = events.map((e) => parseISO(e.start_date));
  const filteredEvents = selectedDate
    ? events.filter((e) => isSameDay(parseISO(e.start_date), selectedDate))
    : events;

  const featuredEvents = events.filter((e) => e.is_featured);

  return (
    <MainLayout>
      <div className="min-h-screen bg-background">
        {/* Header */}
        <section className="py-12 bg-gradient-to-br from-accent/10 via-background to-primary/10">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center"
            >
              <h1 className="text-4xl md:text-5xl font-display font-bold mb-4">
                Upcoming <span className="gradient-text">Events</span>
              </h1>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Join us for worship services, conferences, outreaches, and community gatherings
              </p>
            </motion.div>
          </div>
        </section>

        {/* Featured Events */}
        {featuredEvents.length > 0 && (
          <section className="py-8 border-b border-border">
            <div className="container mx-auto px-4">
              <h2 className="text-2xl font-display font-bold mb-6">Featured Events</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {featuredEvents.slice(0, 3).map((event, index) => (
                  <motion.div
                    key={event.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="relative rounded-2xl overflow-hidden group"
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-primary via-secondary to-accent opacity-90" />
                    <div className="relative p-6 text-primary-foreground">
                      <Badge className="bg-white/20 text-white mb-3">Featured</Badge>
                      <h3 className="text-xl font-display font-bold mb-2">{event.title}</h3>
                      <p className="text-sm opacity-90 line-clamp-2 mb-4">
                        {event.description}
                      </p>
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
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>
        )}

        <div className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Calendar */}
            <div className="lg:col-span-1">
              <div className="sticky top-24 glass-card rounded-2xl p-4 border border-border">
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
                <Button
                  variant="ghost"
                  className="w-full mt-2"
                  onClick={() => setSelectedDate(undefined)}
                >
                  Show All Events
                </Button>
              </div>
            </div>

            {/* Events List */}
            <div className="lg:col-span-3">
              <h2 className="text-2xl font-display font-bold mb-6">
                {selectedDate
                  ? `Events on ${format(selectedDate, "MMMM d, yyyy")}`
                  : "All Upcoming Events"}
              </h2>

              {loading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-40 rounded-2xl bg-muted animate-pulse" />
                  ))}
                </div>
              ) : filteredEvents.length === 0 ? (
                <div className="text-center py-16">
                  <Calendar className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-xl font-semibold mb-2">No events found</h3>
                  <p className="text-muted-foreground">
                    {selectedDate ? "No events on this date" : "Check back soon for upcoming events"}
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredEvents.map((event, index) => {
                    const isRsvped = userRsvps.includes(event.id);
                    const rsvpCount = event.rsvpCount || 0;

                    return (
                      <motion.div
                        key={event.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="glass-card rounded-2xl p-6 border border-border hover:shadow-lg transition-all"
                      >
                        <div className="flex flex-col md:flex-row md:items-center gap-6">
                          {/* Date Badge */}
                          <div className="flex-shrink-0 text-center">
                            <div className="w-20 h-20 rounded-xl bg-primary/10 flex flex-col items-center justify-center">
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
                                <h3 className="text-xl font-display font-bold">
                                  {event.title}
                                </h3>
                                <div className="flex flex-wrap gap-2 mt-1">
                                  {event.branches?.name && (
                                    <Badge variant="outline">{event.branches.name}</Badge>
                                  )}
                                  <Badge
                                    variant="secondary"
                                    className={
                                      event.event_type === "online"
                                        ? "bg-blue-500/10 text-blue-500"
                                        : event.event_type === "hybrid"
                                        ? "bg-purple-500/10 text-purple-500"
                                        : ""
                                    }
                                  >
                                    {event.event_type === "online" && <Video className="h-3 w-3 mr-1" />}
                                    {event.event_type || "In-person"}
                                  </Badge>
                                </div>
                              </div>
                            </div>

                            <p className="text-muted-foreground line-clamp-2 mb-3">
                              {event.description}
                            </p>

                            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Clock className="h-4 w-4" />
                                {format(parseISO(event.start_date), "h:mm a")}
                              </span>
                              {event.location && (
                                <span className="flex items-center gap-1">
                                  <MapPin className="h-4 w-4" />
                                  {event.location}
                                </span>
                              )}
                              <span className="flex items-center gap-1">
                                <Users className="h-4 w-4" />
                                {rsvpCount} attending
                              </span>
                            </div>
                          </div>

                          {/* RSVP Button */}
                          <div className="flex-shrink-0">
                            <Button
                              variant={isRsvped ? "outline" : "default"}
                              onClick={() => handleRsvp(event.id)}
                              disabled={rsvpLoading === event.id}
                              className="min-w-[120px]"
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
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default Events;
