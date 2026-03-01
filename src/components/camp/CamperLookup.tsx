import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Loader2, BedDouble, Users, Briefcase } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

interface LookupResult {
  registrant: { name: string; gender: string; campus_slug: string; industry: string | null };
  dormRoom: { name: string; roommates: string[] } | null;
  activityTeam: { name: string; teammates: string[] } | null;
  industryPeers: string[];
}

export const CamperLookup = () => {
  const [email, setEmail] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [result, setResult] = useState<LookupResult | null>(null);
  const [searched, setSearched] = useState(false);

  const handleLookup = async () => {
    if (!email.trim()) {
      toast({ title: "Please enter your email", variant: "destructive" });
      return;
    }

    setIsSearching(true);
    setResult(null);
    setSearched(true);

    try {
      // Find registrant
      const { data: registrants } = await supabase
        .from("camp_registrants" as any)
        .select("*")
        .eq("email", email.trim().toLowerCase());

      const reg = (registrants as any)?.[0];
      if (!reg) {
        setResult(null);
        setIsSearching(false);
        return;
      }

      // Dorm assignment
      let dormRoom: LookupResult["dormRoom"] = null;
      const { data: dormAssign } = await supabase
        .from("camp_dorm_assignments" as any)
        .select("room_id")
        .eq("registrant_id", reg.id);

      if ((dormAssign as any)?.length) {
        const roomId = (dormAssign as any)[0].room_id;
        const { data: room } = await supabase
          .from("camp_dorm_rooms" as any)
          .select("name")
          .eq("id", roomId)
          .single();

        // Get roommates
        const { data: roommateAssigns } = await supabase
          .from("camp_dorm_assignments" as any)
          .select("registrant_id")
          .eq("room_id", roomId)
          .neq("registrant_id", reg.id);

        const roommateNames: string[] = [];
        if ((roommateAssigns as any)?.length) {
          for (const ra of roommateAssigns as any[]) {
            const { data: r } = await supabase
              .from("camp_registrants" as any)
              .select("name")
              .eq("id", ra.registrant_id)
              .single();
            if ((r as any)?.name) roommateNames.push((r as any).name);
          }
        }

        dormRoom = { name: (room as any)?.name || "Unknown Room", roommates: roommateNames };
      }

      // Activity team assignment
      let activityTeam: LookupResult["activityTeam"] = null;
      const { data: teamAssign } = await supabase
        .from("camp_activity_assignments" as any)
        .select("team_id")
        .eq("registrant_id", reg.id);

      if ((teamAssign as any)?.length) {
        const teamId = (teamAssign as any)[0].team_id;
        const { data: team } = await supabase
          .from("camp_activity_teams" as any)
          .select("name")
          .eq("id", teamId)
          .single();

        const { data: teammateAssigns } = await supabase
          .from("camp_activity_assignments" as any)
          .select("registrant_id")
          .eq("team_id", teamId)
          .neq("registrant_id", reg.id);

        const teammateNames: string[] = [];
        if ((teammateAssigns as any)?.length) {
          for (const ta of teammateAssigns as any[]) {
            const { data: t } = await supabase
              .from("camp_registrants" as any)
              .select("name")
              .eq("id", ta.registrant_id)
              .single();
            if ((t as any)?.name) teammateNames.push((t as any).name);
          }
        }

        activityTeam = { name: (team as any)?.name || "Unknown Team", teammates: teammateNames };
      }

      // Industry peers
      let industryPeers: string[] = [];
      if (reg.industry) {
        const { data: peers } = await supabase
          .from("camp_registrants" as any)
          .select("name")
          .eq("industry", reg.industry)
          .neq("id", reg.id);
        industryPeers = ((peers as any) || []).map((p: any) => p.name);
      }

      setResult({
        registrant: reg,
        dormRoom,
        activityTeam,
        industryPeers,
      });
    } catch (err: any) {
      toast({ title: "Error looking up profile", description: err.message, variant: "destructive" });
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto space-y-4">
      <Card className="bg-card/60 backdrop-blur-md border-primary/20">
        <CardContent className="p-6">
          <h3 className="font-display font-bold text-lg mb-3 text-center">Look Up Your Assignments</h3>
          <p className="text-sm text-muted-foreground text-center mb-4">
            Enter the email you used for your camp profile to see your dorm room, activity team, and industry group.
          </p>
          <div className="flex gap-2">
            <Input
              type="email"
              placeholder="your@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleLookup()}
              maxLength={255}
            />
            <Button onClick={handleLookup} disabled={isSearching} className="gap-2 flex-shrink-0">
              {isSearching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
              Look Up
            </Button>
          </div>
        </CardContent>
      </Card>

      <AnimatePresence>
        {searched && !isSearching && !result && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            <Card className="bg-card/60 border-destructive/20">
              <CardContent className="p-4 text-center text-sm text-muted-foreground">
                No camp profile found for this email. Please complete your camp profile first.
              </CardContent>
            </Card>
          </motion.div>
        )}

        {result && (
          <motion.div
            className="space-y-3"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {/* Dorm Room */}
            <Card className="bg-card/60 backdrop-blur-md border-primary/10">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <BedDouble className="h-5 w-5 text-primary" />
                  <h4 className="font-semibold">Dorm Room</h4>
                </div>
                {result.dormRoom ? (
                  <div>
                    <p className="font-medium text-primary">{result.dormRoom.name}</p>
                    {result.dormRoom.roommates.length > 0 ? (
                      <div className="mt-2 space-y-1">
                        <span className="text-xs text-muted-foreground uppercase tracking-wider">Roommates:</span>
                        {result.dormRoom.roommates.map((r, i) => (
                          <p key={i} className="text-sm">{r}</p>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground mt-1">No roommates assigned yet.</p>
                    )}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">Not yet assigned. Check back later!</p>
                )}
              </CardContent>
            </Card>

            {/* Activity Team */}
            <Card className="bg-card/60 backdrop-blur-md border-primary/10">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Users className="h-5 w-5 text-primary" />
                  <h4 className="font-semibold">Activity Team</h4>
                </div>
                {result.activityTeam ? (
                  <div>
                    <p className="font-medium text-primary">{result.activityTeam.name}</p>
                    {result.activityTeam.teammates.length > 0 ? (
                      <div className="mt-2 space-y-1">
                        <span className="text-xs text-muted-foreground uppercase tracking-wider">Teammates:</span>
                        {result.activityTeam.teammates.map((t, i) => (
                          <p key={i} className="text-sm">{t}</p>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground mt-1">No teammates assigned yet.</p>
                    )}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">Not yet assigned. Check back later!</p>
                )}
              </CardContent>
            </Card>

            {/* Industry Group */}
            <Card className="bg-card/60 backdrop-blur-md border-primary/10">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Briefcase className="h-5 w-5 text-primary" />
                  <h4 className="font-semibold">Industry Group — {result.registrant.industry || "N/A"}</h4>
                </div>
                {result.industryPeers.length > 0 ? (
                  <div className="space-y-1">
                    <span className="text-xs text-muted-foreground uppercase tracking-wider">
                      {result.industryPeers.length} peer{result.industryPeers.length > 1 ? "s" : ""} in your industry:
                    </span>
                    {result.industryPeers.slice(0, 20).map((p, i) => (
                      <p key={i} className="text-sm">{p}</p>
                    ))}
                    {result.industryPeers.length > 20 && (
                      <p className="text-xs text-muted-foreground">...and {result.industryPeers.length - 20} more</p>
                    )}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    {result.registrant.industry ? "No other peers in your industry yet." : "No industry selected."}
                  </p>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
