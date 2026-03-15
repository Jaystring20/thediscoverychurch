import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Users, MapPin, Clock, Calendar, Search, UserPlus, Heart, Filter, MessageCircle, ExternalLink, ChevronDown, FileText } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useBranch } from "@/contexts/BranchContext";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { MainLayout } from "@/components/layout/MainLayout";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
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
  const navigate = useNavigate();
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
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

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

  const toggleExpanded = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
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

          {/* Communities List */}
          {loading ? (
            <div className="max-w-3xl mx-auto space-y-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-32 rounded-2xl glass-card animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="max-w-3xl mx-auto space-y-4">
              {filteredCommunities.map((community, index) => {
                const memberCount = community.community_members?.[0]?.count || 0;
                const isMember = userCommunities.includes(community.id);
                const communityGroups = whatsappGroups[community.id] || [];
                const isExpanded = expandedIds.has(community.id);
                const categoryLabel = COMMUNITY_CATEGORIES.find(cat => cat.value === community.category)?.label || community.branches?.name;

                return (
                  <motion.div
                    key={community.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.04 }}
                  >
                    <Collapsible open={isExpanded} onOpenChange={() => toggleExpanded(community.id)}>
                      <div className="glass-card-strong rounded-2xl overflow-hidden glow-border">
                        {/* Header — always visible */}
                        <CollapsibleTrigger asChild>
                          <button className="w-full text-left p-5 flex items-start gap-4 hover:bg-muted/30 transition-colors">
                            {/* Icon / Image */}
                            <div className="shrink-0 w-14 h-14 rounded-xl overflow-hidden bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
                              {community.image_url ? (
                                <img src={community.image_url} alt={community.name} className="w-full h-full object-cover" />
                              ) : (
                                <Users className="h-7 w-7 text-primary/60" />
                              )}
                            </div>

                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap mb-1">
                                <h3 className="font-display font-bold text-lg leading-tight">{community.name}</h3>
                                {categoryLabel && (
                                  <Badge variant="outline" className="text-[10px] rounded-full shrink-0">
                                    {categoryLabel}
                                  </Badge>
                                )}
                                {isMember && (
                                  <Badge className="text-[10px] rounded-full bg-primary/10 text-primary border-primary/20 shrink-0">
                                    Joined
                                  </Badge>
                                )}
                              </div>

                              <div className="flex items-center gap-3 text-xs text-muted-foreground flex-wrap">
                                {community.location && (
                                  <span className="flex items-center gap-1">
                                    <MapPin className="h-3 w-3 text-primary" />
                                    {community.location}
                                  </span>
                                )}
                                {community.meeting_day && (
                                  <span className="flex items-center gap-1">
                                    <Calendar className="h-3 w-3 text-primary" />
                                    {community.meeting_day}{community.meeting_time && ` · ${community.meeting_time}`}
                                  </span>
                                )}
                                <span className="flex items-center gap-1">
                                  <Users className="h-3 w-3 text-primary" />
                                  {memberCount}/{community.max_members || 1024}
                                </span>
                              </div>
                            </div>

                            <ChevronDown className={`h-5 w-5 text-muted-foreground shrink-0 mt-1 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`} />
                          </button>
                        </CollapsibleTrigger>

                        {/* Always-visible WhatsApp Community button */}
                        {community.whatsapp_link && (
                          <div className="px-5 pb-3">
                            <a
                              href={community.whatsapp_link!}
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white text-sm font-medium h-9 px-3 transition-colors"
                            >
                              <MessageCircle className="h-4 w-4" />
                              Join WhatsApp Group
                            </a>
                          </div>
                        )}

                        {/* Expanded content */}
                        <CollapsibleContent>
                          <div className="px-5 pb-5 space-y-4 border-t border-border/50 pt-4">
                            {/* Description */}
                            {community.description && (
                              <p className="text-sm text-muted-foreground">
                                {community.description}
                              </p>
                            )}

                            {/* WhatsApp Sub-Groups */}
                            {communityGroups.length > 0 && (
                              <div className="rounded-xl bg-muted/40 p-4">
                                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-1.5">
                                  <MessageCircle className="h-3.5 w-3.5" />
                                  WhatsApp Groups
                                </p>
                                <div className="space-y-2">
                                  {communityGroups.map((g) => (
                                    <a
                                      key={g.id}
                                      href={g.whatsapp_link}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="flex items-center gap-2 px-3 py-2 rounded-lg bg-background/60 hover:bg-[#25D366]/10 transition-colors text-sm group"
                                    >
                                      <div className="w-8 h-8 rounded-full bg-[#25D366]/10 flex items-center justify-center shrink-0">
                                        <MessageCircle className="h-4 w-4 text-[#25D366]" />
                                      </div>
                                      <span className="font-medium flex-1">{g.name}</span>
                                      <ExternalLink className="h-3.5 w-3.5 text-muted-foreground group-hover:text-[#25D366] transition-colors" />
                                    </a>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Join / Leave + View Posts */}
                            <div className="flex gap-2 flex-wrap">
                              <Button
                                variant="ghost"
                                size="sm"
                                className="rounded-xl text-primary"
                                onClick={() => navigate(`/feed?community=${community.id}`)}
                              >
                                <FileText className="h-4 w-4 mr-1.5" />
                                View Posts
                              </Button>
                              {isMember ? (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="rounded-xl"
                                  onClick={() => handleLeave(community.id)}
                                >
                                  Leave Community
                                </Button>
                              ) : (
                                <Button
                                  size="sm"
                                  className={`rounded-xl ${memberCount >= (community.max_members || 1024) ? '' : 'glow-lime'}`}
                                  onClick={() => handleJoin(community.id)}
                                  disabled={joiningId === community.id || memberCount >= (community.max_members || 1024)}
                                >
                                  <UserPlus className="h-4 w-4 mr-1.5" />
                                  {memberCount >= (community.max_members || 1024) ? "Full" : "Join Community"}
                                </Button>
                              )}
                            </div>
                          </div>
                        </CollapsibleContent>
                      </div>
                    </Collapsible>
                  </motion.div>
                );
              })}
            </div>
          )}

          {filteredCommunities.length === 0 && !loading && (
            <motion.div 
              className="text-center py-16 glass-card rounded-3xl max-w-3xl mx-auto"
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
