import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { format, parseISO } from "date-fns";
import { Play, Clock, Eye, Search, Filter, Mic2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MainLayout } from "@/components/layout/MainLayout";
import type { Tables } from "@/integrations/supabase/types";

type Sermon = Tables<"sermons">;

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
      .order("published_date", { ascending: false });

    if (data) setSermons(data);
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
        {/* Header */}
        <section className="py-12 bg-gradient-to-br from-primary/10 via-background to-accent/10">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center"
            >
              <h1 className="text-4xl md:text-5xl font-display font-bold mb-4">
                Worship <span className="gradient-text">Library</span>
              </h1>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Access sermons, teachings, and worship content from The Discovery community
              </p>
            </motion.div>
          </div>
        </section>

        {/* Featured Sermon */}
        {featuredSermons.length > 0 && (
          <section className="py-8">
            <div className="container mx-auto px-4">
              <h2 className="text-2xl font-display font-bold mb-6">Featured Message</h2>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative rounded-3xl overflow-hidden group cursor-pointer"
              >
                <div className="aspect-video relative">
                  {featuredSermons[0].thumbnail_url ? (
                    <img
                      src={featuredSermons[0].thumbnail_url}
                      alt={featuredSermons[0].title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-primary via-secondary to-accent" />
                  )}
                  <div className="absolute inset-0 bg-black/40 group-hover:bg-black/50 transition-colors" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-20 h-20 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Play className="h-10 w-10 text-white ml-1" />
                    </div>
                  </div>
                </div>
                <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
                  <Badge className="bg-white/20 text-white mb-3">Featured</Badge>
                  <h3 className="text-3xl font-display font-bold mb-2">
                    {featuredSermons[0].title}
                  </h3>
                  <p className="text-lg opacity-90 line-clamp-2 mb-4 max-w-2xl">
                    {featuredSermons[0].description}
                  </p>
                  <div className="flex items-center gap-6 text-sm">
                    {featuredSermons[0].speaker && (
                      <span className="flex items-center gap-2">
                        <Mic2 className="h-4 w-4" />
                        {featuredSermons[0].speaker}
                      </span>
                    )}
                    {featuredSermons[0].duration_minutes && (
                      <span className="flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        {featuredSermons[0].duration_minutes} min
                      </span>
                    )}
                    <span className="flex items-center gap-2">
                      <Eye className="h-4 w-4" />
                      {featuredSermons[0].view_count || 0} views
                    </span>
                  </div>
                </div>
              </motion.div>
            </div>
          </section>
        )}

        <div className="container mx-auto px-4 py-8">
          {/* Search and Filters */}
          <div className="flex flex-col md:flex-row gap-4 mb-8">
            <div className="relative flex-grow">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search sermons, speakers..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            {series.length > 0 && (
              <div className="flex gap-2 flex-wrap">
                <Button
                  variant={selectedSeries === null ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedSeries(null)}
                >
                  All
                </Button>
                {series.slice(0, 5).map((s) => (
                  <Button
                    key={s}
                    variant={selectedSeries === s ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedSeries(s === selectedSeries ? null : s)}
                  >
                    {s}
                  </Button>
                ))}
              </div>
            )}
          </div>

          {/* Sermons Grid */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="aspect-video rounded-2xl bg-muted animate-pulse" />
              ))}
            </div>
          ) : filteredSermons.length === 0 ? (
            <div className="text-center py-16">
              <Play className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">No sermons found</h3>
              <p className="text-muted-foreground">
                Try adjusting your search or check back for new content
              </p>
            </div>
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
                  <div className="relative aspect-video rounded-xl overflow-hidden mb-3">
                    {sermon.thumbnail_url ? (
                      <img
                        src={sermon.thumbnail_url}
                        alt={sermon.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-primary/30 to-secondary/30 flex items-center justify-center">
                        <Play className="h-12 w-12 text-muted-foreground" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                      <div className="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity transform scale-75 group-hover:scale-100">
                        <Play className="h-6 w-6 text-primary ml-0.5" />
                      </div>
                    </div>
                    {sermon.duration_minutes && (
                      <div className="absolute bottom-2 right-2 px-2 py-1 rounded bg-black/70 text-white text-xs">
                        {sermon.duration_minutes} min
                      </div>
                    )}
                  </div>

                  <h3 className="font-display font-semibold line-clamp-2 group-hover:text-primary transition-colors">
                    {sermon.title}
                  </h3>

                  <div className="flex items-center gap-3 mt-2 text-sm text-muted-foreground">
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

                  {sermon.series_name && (
                    <Badge variant="outline" className="mt-2 text-xs">
                      {sermon.series_name}
                    </Badge>
                  )}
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
