import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Users, MessageCircle, ExternalLink, ArrowRight, Sparkles } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Logo } from "@/components/ui/Logo";
import type { Tables } from "@/integrations/supabase/types";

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

export default function OnboardingCommunities() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const [communities, setCommunities] = useState<Community[]>([]);
  const [whatsappGroups, setWhatsappGroups] = useState<Record<string, WhatsAppGroup[]>>({});
  const [loading, setLoading] = useState(true);
  const [joinedIds, setJoinedIds] = useState<Set<string>>(new Set());
  const [joiningId, setJoiningId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      navigate("/auth");
      return;
    }
    fetchData();
  }, [user]);

  const fetchData = async () => {
    if (!user) return;

    // Get user's branch
    const { data: profile } = await supabase
      .from("profiles")
      .select("branch_id")
      .eq("id", user.id)
      .single();

    // Fetch communities — prioritise user's branch, but show all
    let query = supabase
      .from("missional_communities")
      .select(`*, branches (name), community_members (count)`)
      .eq("is_active", true)
      .order("name");

    const { data: allCommunities } = await query;

    if (allCommunities) {
      // Sort user branch communities first
      const sorted = [...allCommunities].sort((a, b) => {
        if (profile?.branch_id) {
          const aMatch = a.branch_id === profile.branch_id;
          const bMatch = b.branch_id === profile.branch_id;
          if (aMatch && !bMatch) return -1;
          if (!aMatch && bMatch) return 1;
        }
        return 0;
      });
      setCommunities(sorted);
    }

    // Fetch WhatsApp groups
    const { data: groups } = await supabase
      .from("community_whatsapp_groups")
      .select("*")
      .order("sort_order");

    if (groups) {
      const grouped: Record<string, WhatsAppGroup[]> = {};
      groups.forEach((g) => {
        if (!grouped[g.community_id]) grouped[g.community_id] = [];
        grouped[g.community_id].push(g);
      });
      setWhatsappGroups(grouped);
    }

    setLoading(false);
  };

  const handleJoin = async (communityId: string) => {
    if (!user) return;
    setJoiningId(communityId);

    const { error } = await supabase.from("community_members").insert({
      community_id: communityId,
      user_id: user.id,
    });

    if (!error) {
      setJoinedIds((prev) => new Set(prev).add(communityId));
      toast({ title: "Joined!", description: "You've joined the community." });
    } else {
      toast({ title: "Error", description: "Could not join. Try again.", variant: "destructive" });
    }
    setJoiningId(null);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Top bar */}
      <div className="p-6">
        <Logo size="md" />
      </div>

      <div className="flex-1 flex flex-col items-center px-4 pb-12">
        {/* Welcome header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center max-w-lg mb-10"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.15, type: "spring" }}
            className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-5"
          >
            <Sparkles className="h-8 w-8 text-primary" />
          </motion.div>
          <h1 className="text-3xl md:text-4xl font-display font-bold mb-3">
            Welcome to The Discovery! 🎉
          </h1>
          <p className="text-muted-foreground text-lg">
            Connect with communities near you. Join a WhatsApp community to stay in the loop.
          </p>
        </motion.div>

        {/* Communities */}
        {loading ? (
          <div className="w-full max-w-2xl space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 rounded-2xl glass-card animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="w-full max-w-2xl space-y-3">
            {communities.map((community, idx) => {
              const groups = whatsappGroups[community.id] || [];
              const memberCount = community.community_members?.[0]?.count || 0;
              const joined = joinedIds.has(community.id);

              return (
                <motion.div
                  key={community.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="glass-card-strong rounded-2xl p-5 glow-border"
                >
                  <div className="flex items-start gap-4">
                    <div className="shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
                      {community.image_url ? (
                        <img src={community.image_url} alt="" className="w-full h-full object-cover rounded-xl" />
                      ) : (
                        <Users className="h-6 w-6 text-primary/60" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <h3 className="font-display font-bold">{community.name}</h3>
                        {community.branches?.name && (
                          <Badge variant="outline" className="text-[10px] rounded-full">
                            {community.branches.name}
                          </Badge>
                        )}
                      </div>

                      <p className="text-xs text-muted-foreground mb-3">
                        {memberCount} member{memberCount !== 1 ? "s" : ""}
                        {community.meeting_day && ` · ${community.meeting_day}`}
                      </p>

                      {/* Action buttons */}
                      <div className="flex flex-wrap gap-2">
                        {community.whatsapp_link && (
                          <a
                            href={community.whatsapp_link!}
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs font-medium h-8 px-2.5 transition-colors"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                            Join WhatsApp Group
                          </a>
                        )}

                        {groups.map((g) => (
                          <a
                            key={g.id}
                            href={g.whatsapp_link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#25D366]/10 text-[#25D366] hover:bg-[#25D366]/20 transition-colors"
                          >
                            <ExternalLink className="h-3 w-3" />
                            {g.name}
                          </a>
                        ))}

                        {!joined ? (
                          <Button
                            size="sm"
                            variant="outline"
                            className="rounded-xl text-xs h-8"
                            disabled={joiningId === community.id}
                            onClick={() => handleJoin(community.id)}
                          >
                            Join
                          </Button>
                        ) : (
                          <Badge className="bg-primary/10 text-primary border-primary/20 text-xs">
                            ✓ Joined
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Continue button */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-10 flex flex-col items-center gap-3"
        >
          <Button
            size="lg"
            className="rounded-xl px-8 glow-lime"
            onClick={() => navigate("/")}
          >
            Continue to App
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
          <button
            onClick={() => navigate("/")}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            Skip for now
          </button>
        </motion.div>
      </div>
    </div>
  );
}
