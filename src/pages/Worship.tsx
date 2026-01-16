import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { format, parseISO } from "date-fns";
import { Play, Clock, Eye, Search, Mic2, Headphones, Youtube, ExternalLink, Download, Music } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MainLayout } from "@/components/layout/MainLayout";
import { YouTubeEmbed } from "@/components/ui/YouTubeEmbed";
import type { Tables } from "@/integrations/supabase/types";
import heroWorship from "@/assets/hero-worship.jpg";

// Featured videos from AVALANCHE 2025 Conference
const avalancheVideos = [
  { id: "hwvcYe7o_yE", title: "AVALANCHE 2025 Session", channel: "AVALANCHE 2025" },
  { id: "rrdqz21I6zo", title: "AVALANCHE 2025 Session", channel: "AVALANCHE 2025" },
  { id: "zz-BYQ0aV8M", title: "AVALANCHE 2025 Session", channel: "AVALANCHE 2025" },
  { id: "TxJCJ9dBDlw", title: "AVALANCHE 2025 Session", channel: "AVALANCHE 2025" },
  { id: "awXGOfrvHUE", title: "AVALANCHE 2025 Session", channel: "AVALANCHE 2025" },
  { id: "0z3YGoM2jyg", title: "AVALANCHE 2025 Session", channel: "AVALANCHE 2025" },
];

// Discovery Lagos Sermons - Update titles when available
const discoverySermons = [
  { id: "k_xxR6IAjuM", title: "Message Title Coming Soon", channel: "The Discovery Lagos" },
  { id: "5Oi2K2I758A", title: "Message Title Coming Soon", channel: "The Discovery Lagos" },
  { id: "DBYlOYh9ue4", title: "Message Title Coming Soon", channel: "The Discovery Lagos" },
  { id: "eXdMLqwX3-E", title: "Message Title Coming Soon", channel: "The Discovery Lagos" },
  { id: "Eb9aAl2lYz4", title: "Message Title Coming Soon", channel: "The Discovery Lagos" },
  { id: "2x9GIBv48a8", title: "Message Title Coming Soon", channel: "The Discovery Lagos" },
  { id: "lENS6uAoQLs", title: "Message Title Coming Soon", channel: "The Discovery Lagos" },
  { id: "g6bhat2KkJE", title: "Message Title Coming Soon", channel: "The Discovery Lagos" },
  { id: "MJUF8-Nx-yA", title: "Message Title Coming Soon", channel: "The Discovery Lagos" },
  { id: "Nfpe9LBGhsI", title: "Message Title Coming Soon", channel: "The Discovery Lagos" },
  { id: "6UxHTfiMDM8", title: "Message Title Coming Soon", channel: "The Discovery Lagos" },
];

type Sermon = Tables<"sermons"> & {
  audio_url?: string | null;
  content_category?: string | null;
};

const Worship = () => {
  const [sermons, setSermons] = useState<Sermon[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedSeries, setSelectedSeries] = useState<string | null>(null);

  useEffect(() => {
    fetchSermons();
  }, []);

  const fetchSermons = async () => {
    const { data } = await supabase
      .from("sermons")
      .select("*")
      .eq("content_category", "sermon")
      .order("published_date", { ascending: false });

    if (data) setSermons(data as Sermon[]);
    setLoading(false);
  };

  const featuredSermons = sermons.filter((s) => s.is_featured);
  const series = [...new Set(sermons.map((s) => s.series_name).filter(Boolean))];

  const filteredSermons = sermons.filter((sermon) => {
    const matchesSearch =
      sermon.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sermon.speaker?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sermon.description?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesSeries = !selectedSeries || sermon.series_name === selectedSeries;

    return matchesSearch && matchesSeries;
  });

  return (
    <MainLayout>
      <div className="min-h-screen bg-background">
        {/* Hero Header */}
        <section className="relative py-24 overflow-hidden">
          <div className="absolute inset-0">
            <img 
              src={heroWorship} 
              alt="Worship gathering" 
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-background/90 via-background/70 to-background" />
          </div>

          {/* Animated Orbs */}
          <motion.div
            className="absolute top-20 right-20 w-64 h-64 rounded-full bg-primary/20 blur-[80px]"
            animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
            transition={{ duration: 8, repeat: Infinity }}
          />
          <motion.div
            className="absolute bottom-20 left-20 w-48 h-48 rounded-full bg-secondary/20 blur-[60px]"
            animate={{ scale: [1.2, 1, 1.2], opacity: [0.4, 0.2, 0.4] }}
            transition={{ duration: 10, repeat: Infinity }}
          />

          <div className="container mx-auto px-4 relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center max-w-3xl mx-auto"
            >
              <motion.span 
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card text-primary text-sm font-semibold mb-6"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring" }}
              >
                <Headphones className="h-4 w-4" />
                On-Demand Content
              </motion.span>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold mb-6">
                <span className="gradient-text">Sermons</span>
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
                Access sermons, teachings, and worship content from The Discovery community
              </p>
            </motion.div>
          </div>
        </section>

        {/* Featured Sermon */}
        {featuredSermons.length > 0 && (
          <section className="py-8 relative">
            <div className="container mx-auto px-4">
              <h2 className="text-2xl font-display font-bold mb-6 flex items-center gap-2">
                <span className="w-2 h-8 bg-gradient-to-b from-primary to-secondary rounded-full" />
                Featured Message
              </h2>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative rounded-3xl overflow-hidden group cursor-pointer glass-card-strong hover-lift"
              >
                <div className="aspect-video relative">
                  {featuredSermons[0].thumbnail_url ? (
                    <img
                      src={featuredSermons[0].thumbnail_url}
                      alt={featuredSermons[0].title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-primary/30 via-secondary/20 to-accent/30">
                      <motion.div
                        className="absolute inset-0 flex items-center justify-center"
                        animate={{ opacity: [0.5, 1, 0.5] }}
                        transition={{ duration: 3, repeat: Infinity }}
                      >
                        <div className="w-48 h-48 rounded-full bg-primary/20 blur-3xl" />
                      </motion.div>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <motion.div 
                      className="w-24 h-24 rounded-full glass-card flex items-center justify-center group-hover:scale-110 transition-transform animate-glow"
                      whileHover={{ scale: 1.1 }}
                    >
                      <Play className="h-12 w-12 text-primary ml-1" />
                    </motion.div>
                  </div>
                </div>
                <div className="absolute bottom-0 left-0 right-0 p-8">
                  <Badge className="glass-card text-primary border-primary/30 mb-3">Featured</Badge>
                  <h3 className="text-3xl font-display font-bold mb-2">
                    {featuredSermons[0].title}
                  </h3>
                  <p className="text-lg text-muted-foreground line-clamp-2 mb-4 max-w-2xl">
                    {featuredSermons[0].description}
                  </p>
                  <div className="flex items-center gap-6 text-sm text-muted-foreground">
                    {featuredSermons[0].speaker && (
                      <span className="flex items-center gap-2">
                        <Mic2 className="h-4 w-4 text-primary" />
                        {featuredSermons[0].speaker}
                      </span>
                    )}
                    {featuredSermons[0].duration_minutes && (
                      <span className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-primary" />
                        {featuredSermons[0].duration_minutes} min
                      </span>
                    )}
                    <span className="flex items-center gap-2">
                      <Eye className="h-4 w-4 text-primary" />
                      {featuredSermons[0].view_count || 0} views
                    </span>
                  </div>
                </div>
              </motion.div>
            </div>
          </section>
        )}

        {/* Discovery Lagos Sermons Section */}
        <section className="py-12 relative">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mb-8"
            >
              <h2 className="text-2xl font-display font-bold mb-2 flex items-center gap-2">
                <span className="w-2 h-8 bg-gradient-to-b from-primary to-secondary rounded-full" />
                The Discovery Lagos
              </h2>
              <p className="text-muted-foreground flex items-center gap-2">
                <Youtube className="h-4 w-4 text-red-500" />
                Watch Sunday services from The Discovery Lagos
              </p>
            </motion.div>

            {/* Main Featured Video */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
              >
                <YouTubeEmbed 
                  videoId={discoverySermons[0].id} 
                  title={discoverySermons[0].title}
                />
                <div className="mt-4">
                  <Badge className="bg-primary/20 text-primary border-primary/30 mb-2">
                    {discoverySermons[0].channel}
                  </Badge>
                  <h3 className="text-xl font-display font-semibold">{discoverySermons[0].title}</h3>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
              >
                <YouTubeEmbed 
                  videoId={discoverySermons[1].id} 
                  title={discoverySermons[1].title}
                />
                <div className="mt-4">
                  <Badge className="bg-secondary/20 text-secondary border-secondary/30 mb-2">
                    {discoverySermons[1].channel}
                  </Badge>
                  <h3 className="text-xl font-display font-semibold">{discoverySermons[1].title}</h3>
                </div>
              </motion.div>
            </div>

            {/* More Sermons Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {discoverySermons.slice(2).map((video, index) => (
                <motion.a
                  key={video.id}
                  href={`https://www.youtube.com/watch?v=${video.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="group block bg-card/60 backdrop-blur-sm border border-border/50 rounded-xl overflow-hidden hover:border-red-500/30 transition-all"
                  whileHover={{ y: -5, boxShadow: "0 20px 40px -12px hsl(var(--primary) / 0.2)" }}
                >
                  <div className="relative aspect-video overflow-hidden">
                    <img
                      src={`https://img.youtube.com/vi/${video.id}/hqdefault.jpg`}
                      alt={video.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-card/80 via-transparent to-transparent" />
                    
                    {/* Play Button */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-14 h-14 rounded-full bg-red-600 flex items-center justify-center group-hover:scale-110 transition-transform shadow-xl shadow-red-600/30">
                        <Play className="h-6 w-6 text-white fill-white ml-0.5" />
                      </div>
                    </div>

                    {/* YouTube Badge */}
                    <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-sm">
                      <Youtube className="h-3.5 w-3.5 text-red-500" />
                      <span className="text-[10px] font-medium text-white">YouTube</span>
                    </div>
                  </div>
                  
                  <div className="p-4">
                    <p className="text-xs text-primary font-medium mb-1.5">{video.channel}</p>
                    <h4 className="font-semibold text-sm leading-snug mb-2 group-hover:text-primary transition-colors line-clamp-2">
                      {video.title}
                    </h4>
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground group-hover:text-red-500 transition-colors">
                      <ExternalLink className="h-3 w-3" />
                      <span>Watch on YouTube</span>
                    </div>
                  </div>
                </motion.a>
              ))}
            </div>
          </div>
        </section>

        {/* AVALANCHE 2025 Conference Section */}
        <section className="py-12 relative">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mb-8"
            >
              <h2 className="text-2xl font-display font-bold mb-2 flex items-center gap-2">
                <span className="w-2 h-8 bg-gradient-to-b from-secondary to-accent rounded-full" />
                AVALANCHE 2025 Conference
              </h2>
              <p className="text-muted-foreground flex items-center gap-2">
                <Youtube className="h-4 w-4 text-red-500" />
                Watch sessions from AVALANCHE 2025
              </p>
            </motion.div>

            {/* Videos Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {avalancheVideos.map((video, index) => (
                <motion.a
                  key={video.id}
                  href={`https://www.youtube.com/watch?v=${video.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="group block bg-card/60 backdrop-blur-sm border border-border/50 rounded-xl overflow-hidden hover:border-red-500/30 transition-all"
                  whileHover={{ y: -5, boxShadow: "0 20px 40px -12px hsl(var(--secondary) / 0.2)" }}
                >
                  <div className="relative aspect-video overflow-hidden">
                    <img
                      src={`https://img.youtube.com/vi/${video.id}/hqdefault.jpg`}
                      alt={video.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-card/80 via-transparent to-transparent" />
                    
                    {/* Play Button */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-14 h-14 rounded-full bg-red-600 flex items-center justify-center group-hover:scale-110 transition-transform shadow-xl shadow-red-600/30">
                        <Play className="h-6 w-6 text-white fill-white ml-0.5" />
                      </div>
                    </div>

                    {/* YouTube Badge */}
                    <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-sm">
                      <Youtube className="h-3.5 w-3.5 text-red-500" />
                      <span className="text-[10px] font-medium text-white">YouTube</span>
                    </div>
                  </div>
                  
                  <div className="p-4">
                    <p className="text-xs text-secondary font-medium mb-1.5">{video.channel}</p>
                    <h4 className="font-semibold text-sm leading-snug mb-2 group-hover:text-secondary transition-colors line-clamp-2">
                      {video.title}
                    </h4>
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground group-hover:text-red-500 transition-colors">
                      <ExternalLink className="h-3 w-3" />
                      <span>Watch on YouTube</span>
                    </div>
                  </div>
                </motion.a>
              ))}
            </div>
          </div>
        </section>

        <div className="container mx-auto px-4 py-8">
          {/* Search and Filters */}
          <motion.div 
            className="glass-card rounded-2xl p-6 mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-grow">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  placeholder="Search sermons, speakers..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-12 h-12 bg-background/50 border-border/50 rounded-xl"
                />
              </div>
              {series.length > 0 && (
                <div className="flex gap-2 flex-wrap">
                  <Button
                    variant={selectedSeries === null ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedSeries(null)}
                    className="rounded-full"
                  >
                    All
                  </Button>
                  {series.slice(0, 5).map((s) => (
                    <Button
                      key={s}
                      variant={selectedSeries === s ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSelectedSeries(s === selectedSeries ? null : s)}
                      className="rounded-full"
                    >
                      {s}
                    </Button>
                  ))}
                </div>
              )}
            </div>
          </motion.div>

          {/* Sermons Grid */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="aspect-video rounded-2xl bg-muted/50 animate-pulse glass-card" />
              ))}
            </div>
          ) : filteredSermons.length === 0 ? (
            <motion.div 
              className="text-center py-16 glass-card rounded-3xl"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <div className="w-20 h-20 rounded-full glass-card mx-auto mb-6 flex items-center justify-center">
                <Play className="h-10 w-10 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-semibold mb-2">No sermons found</h3>
              <p className="text-muted-foreground">
                Try adjusting your search or check back for new content
              </p>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredSermons.map((sermon, index) => (
                <motion.div
                  key={sermon.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="group cursor-pointer"
                >
                  <div className="glass-card rounded-2xl overflow-hidden hover-lift glow-border">
                    <div className="relative aspect-video overflow-hidden">
                      {sermon.thumbnail_url ? (
                        <img
                          src={sermon.thumbnail_url}
                          alt={sermon.title}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
                          <Play className="h-12 w-12 text-muted-foreground" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <motion.div 
                          className="w-14 h-14 rounded-full glass-card flex items-center justify-center"
                          whileHover={{ scale: 1.1 }}
                        >
                          <Play className="h-7 w-7 text-primary ml-0.5" />
                        </motion.div>
                      </div>
                      {sermon.duration_minutes && (
                        <div className="absolute bottom-2 right-2 px-2 py-1 rounded-lg glass-card text-xs font-medium">
                          {sermon.duration_minutes} min
                        </div>
                      )}
                    </div>

                    <div className="p-4">
                      <h3 className="font-display font-semibold line-clamp-2 group-hover:text-primary transition-colors mb-2">
                        {sermon.title}
                      </h3>

                      <div className="flex items-center gap-3 text-sm text-muted-foreground">
                        {sermon.speaker && (
                          <span className="flex items-center gap-1">
                            <Mic2 className="h-3 w-3" />
                            {sermon.speaker}
                          </span>
                        )}
                        {sermon.published_date && (
                          <span>{format(parseISO(sermon.published_date), "MMM d, yyyy")}</span>
                        )}
                      </div>

                      {/* Audio Player */}
                      {sermon.audio_url && (
                        <div className="mt-3 p-2 rounded-lg bg-muted/50" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center gap-2 mb-1.5">
                            <Headphones className="h-3.5 w-3.5 text-primary" />
                            <span className="text-xs font-medium text-primary">Listen Now</span>
                            <a
                              href={sermon.audio_url}
                              download
                              className="ml-auto flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors"
                              title="Download Audio"
                            >
                              <Download className="h-3 w-3" />
                            </a>
                          </div>
                          <audio 
                            controls 
                            className="w-full h-8 [&::-webkit-media-controls-panel]:bg-background/50"
                            preload="none"
                          >
                            <source src={sermon.audio_url} type="audio/mpeg" />
                            Your browser does not support the audio element.
                          </audio>
                        </div>
                      )}

                      <div className="flex items-center justify-between mt-3">
                        {sermon.series_name && (
                          <Badge variant="outline" className="text-xs rounded-full">
                            {sermon.series_name}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
};

export default Worship;
