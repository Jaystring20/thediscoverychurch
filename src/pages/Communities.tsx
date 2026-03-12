import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Users, MapPin, Clock, Calendar, Search, UserPlus, Heart, Filter, MessageCircle, ExternalLink } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useBranch } from "@/contexts/BranchContext";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { MainLayout } from "@/components/layout/MainLayout";
import type { Tables } from "@/integrations/supabase/types";
import communityFellowship from "@/assets/community-fellowship.jpg";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Community = Tables<"missional_communities"> & {
  branches?: { name: string } | null;
  community_members?: { count: number }[];
};

interface WhatsAppGroup {
  id: string;
  community_id: string;
  name: string;
  whatsapp_link: string;
  sort_order: number;
}

const COMMUNITY_CATEGORIES = [
  { value: "all", label: "All Categories" },
  { value: "business", label: "Business & Entrepreneurs" },
  { value: "corporate", label: "Corporate Professionals" },
  { value: "education", label: "Education" },
  { value: "family", label: "Family, Health & Lifestyle" },
  { value: "governance", label: "Governance, Politics & Nation Building" },
  { value: "tech", label: "Tech & Creatives" },
  { value: "diaspora", label: "The Diaspora" },
] as const;

const Communities = () => {
  const { user } = useAuth();
  const { userBranch, allBranches } = useBranch();
  const { toast } = useToast();
  const [communities, setCommunities] = useState<Community[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [joiningId, setJoiningId] = useState<string | null>(null);
  const [userCommunities, setUserCommunities] = useState<string[]>([]);
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [whatsappGroups, setWhatsappGroups] = useState<Record<string, WhatsAppGroup[]>>({});

  useEffect(() => {
    fetchCommunities();
    fetchAllWhatsAppGroups();
    if (user) fetchUserCommunities();
  }, [user]);

  const fetchCommunities = async () => {
    const { data } = await supabase
      .from("missional_communities")
      .select(`
        *,
        branches (name),
        community_members (count)
      `)
      .eq("is_active", true)
      .order("name");

    if (data) setCommunities(data);
    setLoading(false);
  };

  const fetchAllWhatsAppGroups = async () => {
    const { data } = await supabase
      .from("community_whatsapp_groups")
      .select("*")
      .order("sort_order");

    if (data) {
      const grouped: Record<string, WhatsAppGroup[]> = {};
      data.forEach((g) => {
        if (!grouped[g.community_id]) grouped[g.community_id] = [];
        grouped[g.community_id].push(g);
      });
      setWhatsappGroups(grouped);
    }
  };

  const fetchUserCommunities = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("community_members")
      .select("community_id")
      .eq("user_id", user.id);

    if (data) setUserCommunities(data.map((m) => m.community_id));
  };

  const handleJoin = async (communityId: string) => {
    if (!user) {
      toast({
        title: "Sign in required",
        description: "Please sign in to join a community",
        variant: "destructive",
      });
      return;
    }

    setJoiningId(communityId);
    const { error } = await supabase.from("community_members").insert({
      community_id: communityId,
      user_id: user.id,
    });

    if (error) {
      toast({
        title: "Error",
        description: "Failed to join community",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Welcome!",
        description: "You've joined the community",
      });
      setUserCommunities([...userCommunities, communityId]);
    }
    setJoiningId(null);
  };

  const handleLeave = async (communityId: string) => {
    if (!user) return;

    const { error } = await supabase
      .from("community_members")
      .delete()
      .eq("community_id", communityId)
      .eq("user_id", user.id);

    if (error) {
      toast({
        title: "Error",
        description: "Failed to leave community",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Left community",
        description: "You've left the community",
      });
      setUserCommunities(userCommunities.filter((id) => id !== communityId));
    }
  };

  const filteredCommunities = communities
    .filter(
      (c) =>
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.location?.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .filter((c) => categoryFilter === "all" || c.category === categoryFilter)
    .sort((a, b) => {
      if (userBranch) {
        const aIsUserBranch = a.branch_id === userBranch.id;
        const bIsUserBranch = b.branch_id === userBranch.id;
        if (aIsUserBranch && !bIsUserBranch) return -1;
        if (!aIsUserBranch && bIsUserBranch) return 1;
      }
      return 0;
    });

  return (
    <MainLayout>
      <div className="min-h-screen bg-background">
        {/* Hero Header */}
        <section className="relative py-24 overflow-hidden">
          <div className="absolute inset-0">
            <img 
              src={communityFellowship} 
              alt="Community fellowship" 
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-background/90 via-background/70 to-background" />
          </div>

          <motion.div
            className="absolute top-20 right-20 w-64 h-64 rounded-full bg-secondary/20 blur-[80px]"
            animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
            transition={{ duration: 8, repeat: Infinity }}
          />
          <motion.div
            className="absolute bottom-20 left-20 w-48 h-48 rounded-full bg-primary/20 blur-[60px]"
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
                <Heart className="h-4 w-4" />
                Find Your Tribe
              </motion.span>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold mb-6">
                Missional <span className="gradient-text">Communities</span>
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
                Join a community of believers doing life together through Pray, Play, Eat, Grow, and Go Together (PPEGG)
              </p>
            </motion.div>
          </div>
        </section>

        <div className="container mx-auto px-4 py-8">
          <motion.div 
            className="max-w-md mx-auto mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder="Search communities..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 h-14 bg-background/50 border-border/50 rounded-2xl glass-card"
              />
            </div>
          </motion.div>

          {/* Category Filter */}
          <motion.div 
            className="max-w-sm mx-auto mb-12"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className="flex items-center gap-2 mb-2">
              <Filter className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">Filter by Category</span>
            </div>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="rounded-xl glass-card">
                <SelectValue placeholder="All categories" />
              </SelectTrigger>
              <SelectContent>
                {COMMUNITY_CATEGORIES.map((category) => (
                  <SelectItem key={category.value} value={category.value}>
                    {category.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </motion.div>

          {/* Communities Grid */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div
                  key={i}
                  className="h-80 rounded-3xl glass-card animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCommunities.map((community, index) => {
                const memberCount = community.community_members?.[0]?.count || 0;
                const isMember = userCommunities.includes(community.id);
                const communityGroups = whatsappGroups[community.id] || [];

                return (
                  <motion.div
                    key={community.id}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="glass-card-strong rounded-3xl overflow-hidden hover-lift glow-border"
                  >
                    {community.image_url ? (
                      <div className="relative h-48 overflow-hidden">
                        <img
                          src={community.image_url}
                          alt={community.name}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-card via-card/30 to-transparent" />
                      </div>
                    ) : (
                      <div className="relative h-48 overflow-hidden bg-gradient-to-br from-primary/20 via-secondary/10 to-accent/20">
                        <motion.div
                          className="absolute inset-0 flex items-center justify-center"
                          animate={{ scale: [1, 1.1, 1] }}
                          transition={{ duration: 4, repeat: Infinity }}
                        >
                          <div className="w-32 h-32 rounded-full bg-primary/20 blur-3xl" />
                        </motion.div>
                        <div className="absolute inset-0 flex items-center justify-center">
                          <Users className="h-16 w-16 text-primary/50" />
                        </div>
                      </div>
                    )}

                    <div className="p-5">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-display font-bold text-lg">
                          {community.name}
                        </h3>
                        <Badge variant="outline" className="text-xs rounded-full">
                          {COMMUNITY_CATEGORIES.find(cat => cat.value === community.category)?.label || community.branches?.name}
                        </Badge>
                      </div>

                      <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                        {community.description || "Join us for fellowship and community life"}
                      </p>

                      <div className="space-y-2 text-sm text-muted-foreground mb-4">
                        {community.meeting_day && (
                          <p className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-primary" />
                            {community.meeting_day}
                            {community.meeting_time && ` at ${community.meeting_time}`}
                          </p>
                        )}
                        {community.location && (
                          <p className="flex items-center gap-2">
                            <MapPin className="h-4 w-4 text-primary" />
                            {community.location}
                          </p>
                        )}
                        <p className="flex items-center gap-2">
                          <Users className="h-4 w-4 text-primary" />
                          {memberCount} / {community.max_members || 12} members
                        </p>
                      </div>

                      <div className="space-y-2">
                        {isMember ? (
                          <Button
                            variant="outline"
                            className="w-full rounded-xl"
                            onClick={() => handleLeave(community.id)}
                          >
                            Leave Community
                          </Button>
                        ) : (
                          <Button
                            className={`w-full rounded-xl ${memberCount >= (community.max_members || 12) ? '' : 'glow-lime'}`}
                            onClick={() => handleJoin(community.id)}
                            disabled={joiningId === community.id || memberCount >= (community.max_members || 12)}
                          >
                            <UserPlus className="h-4 w-4 mr-2" />
                            {memberCount >= (community.max_members || 12) ? "Full" : "Join Community"}
                          </Button>
                        )}

                        {community.whatsapp_link && (
                          <Button
                            className="w-full rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white"
                            onClick={() => window.open(community.whatsapp_link!, '_blank')}
                          >
                            <MessageCircle className="h-4 w-4 mr-2" />
                            Join WhatsApp Community
                          </Button>
                        )}

                        {/* WhatsApp Group Links */}
                        {communityGroups.length > 0 && (
                          <div className="pt-1">
                            <p className="text-xs font-medium text-muted-foreground mb-1.5">WhatsApp Groups</p>
                            <div className="flex flex-wrap gap-1.5">
                              {communityGroups.map((g) => (
                                <a
                                  key={g.id}
                                  href={g.whatsapp_link}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-[#25D366]/10 text-[#25D366] hover:bg-[#25D366]/20 transition-colors"
                                >
                                  <ExternalLink className="h-3 w-3" />
                                  {g.name}
                                </a>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}

          {filteredCommunities.length === 0 && !loading && (
            <motion.div 
              className="text-center py-16 glass-card rounded-3xl"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <div className="w-20 h-20 rounded-full glass-card mx-auto mb-6 flex items-center justify-center">
                <Users className="h-10 w-10 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-semibold mb-2">No communities found</h3>
              <p className="text-muted-foreground">
                Try adjusting your search or check back later
              </p>
            </motion.div>
          )}
        </div>
      </div>
    </MainLayout>
  );
};

export default Communities;
