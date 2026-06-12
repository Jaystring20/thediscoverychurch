import { motion } from "framer-motion";
import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";
import { Calendar, Clock, MapPin, ArrowLeft, Users, Share2, ExternalLink, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MainLayout } from "@/components/layout/MainLayout";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";

const EventDetail = () => {
  const { id } = useParams<{ id: string }>();

  const { data: event, isLoading, error } = useQuery({
    queryKey: ['event', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('events')
        .select('*')
        .eq('id', id)
        .single();
      
      if (error) throw error;
      return data;
    },
    enabled: !!id
  });

  const { data: rsvpCount } = useQuery({
    queryKey: ['event-rsvp-count', id],
    queryFn: async () => {
      const { count, error } = await supabase
        .from('event_rsvps')
        .select('*', { count: 'exact', head: true })
        .eq('event_id', id);
      
      if (error) throw error;
      return count || 0;
    },
    enabled: !!id
  });

  const handleShare = async () => {
    try {
      await navigator.share({
        title: event?.title,
        text: event?.description || '',
        url: window.location.href,
      });
    } catch {
      navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied to clipboard!");
    }
  };

  if (isLoading) {
    return (
      <MainLayout>
        <div className="container mx-auto px-4 py-12">
          <Skeleton className="h-8 w-32 mb-8" />
          <Skeleton className="h-64 md:h-96 w-full rounded-2xl mb-8" />
          <Skeleton className="h-12 w-3/4 mb-4" />
          <Skeleton className="h-6 w-1/2 mb-8" />
          <div className="grid md:grid-cols-3 gap-4">
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
          </div>
        </div>
      </MainLayout>
    );
  }

  if (error || !event) {
    return (
      <MainLayout>
        <div className="container mx-auto px-4 py-24 text-center">
          <h1 className="text-2xl font-bold mb-4">Event Not Found</h1>
          <p className="text-muted-foreground mb-8">This event may have been removed or doesn't exist.</p>
          <Button asChild>
            <Link to="/events">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Events
            </Link>
          </Button>
        </div>
      </MainLayout>
    );
  }

  const startDate = new Date(event.start_date);
  const endDate = event.end_date ? new Date(event.end_date) : null;

  return (
    <MainLayout>
      <div className="min-h-screen">
        {/* Hero Section */}
        <div className="relative h-64 md:h-96 overflow-hidden">
          {event.image_url ? (
            <img 
              src={event.image_url} 
              alt={event.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-primary/30 via-accent/20 to-secondary/30" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
          
          {/* Back Button */}
          <motion.div 
            className="absolute top-6 left-6"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <Button 
              variant="secondary" 
              size="sm" 
              asChild
              className="backdrop-blur-sm bg-background/80"
            >
              <Link to="/events">
                <ArrowLeft className="mr-2 h-4 w-4" />
                All Events
              </Link>
            </Button>
          </motion.div>
        </div>

        {/* Content */}
        <div className="container mx-auto px-4 -mt-24 relative z-10 pb-16">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            {/* Event Card */}
            <div className="bg-card/80 backdrop-blur-xl border border-border/50 rounded-2xl p-6 md:p-10 shadow-2xl">
              {/* Header */}
              <div className="flex flex-wrap items-start justify-between gap-4 mb-8">
                <div>
                  {event.event_type && (
                    <span className="inline-block px-3 py-1 text-xs font-medium rounded-full bg-primary/10 text-primary mb-4 capitalize">
                      {event.event_type.replace('_', ' ')}
                    </span>
                  )}
                  <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-2">
                    {event.title}
                  </h1>
                </div>
                <Button 
                  variant="outline" 
                  size="icon"
                  onClick={handleShare}
                  className="shrink-0"
                >
                  <Share2 className="h-4 w-4" />
                </Button>
              </div>

              {/* Details Grid */}
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <div className="flex items-center gap-3 p-4 rounded-xl bg-primary/5 border border-primary/10">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <Calendar className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Date</p>
                    <p className="font-semibold">{format(startDate, 'EEEE, MMMM d, yyyy')}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-4 rounded-xl bg-accent/5 border border-accent/10">
                  <div className="p-2 rounded-lg bg-accent/10">
                    <Clock className="h-5 w-5 text-accent" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Time</p>
                    <p className="font-semibold">
                      {format(startDate, 'h:mm a')}
                      {endDate && ` - ${format(endDate, 'h:mm a')}`}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-4 rounded-xl bg-secondary/5 border border-secondary/10">
                  <div className="p-2 rounded-lg bg-secondary/10">
                    <MapPin className="h-5 w-5 text-secondary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Location</p>
                    <p className="font-semibold">{event.location || 'TBA'}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-4 rounded-xl bg-highlight/5 border border-highlight/10">
                  <div className="p-2 rounded-lg bg-highlight/10">
                    <Users className="h-5 w-5 text-highlight" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Attending</p>
                    <p className="font-semibold">
                      {(() => {
                        const total = (rsvpCount || 0) + ((event as any).external_attendee_count || 0);
                        return `${total} ${total === 1 ? 'person' : 'people'}`;
                      })()}
                      {event.max_attendees && ` / ${event.max_attendees}`}
                    </p>
                  </div>
                </div>
              </div>

              {/* Description */}
              {event.description && (
                <div className="mb-8">
                  <h2 className="text-xl font-semibold mb-4">About This Event</h2>
                  <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
                    {event.description}
                  </p>
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-wrap gap-4">
                {(event as any).registration_url ? (
                  <Button size="lg" className="rounded-full" asChild>
                    <a href={(event as any).registration_url} target="_blank" rel="noopener noreferrer">
                      <ArrowUpRight className="mr-2 h-4 w-4" />
                      Register Now
                    </a>
                  </Button>
                ) : (
                  <Button size="lg" className="rounded-full">
                    RSVP Now
                  </Button>
                )}
                {event.livestream_url && (
                  <Button 
                    variant="outline" 
                    size="lg" 
                    className="rounded-full"
                    asChild
                  >
                    <a href={event.livestream_url} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="mr-2 h-4 w-4" />
                      Watch Livestream
                    </a>
                  </Button>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </MainLayout>
  );
};

export default EventDetail;
