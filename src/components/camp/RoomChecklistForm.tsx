import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ClipboardCheck, Loader2, CheckCircle2, XCircle, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

interface ChecklistItem {
  key: string;
  label: string;
}

const CHECKLIST_ITEMS: ChecklistItem[] = [
  { key: "lights_working", label: "Lights Working" },
  { key: "fans_working", label: "Fans Working" },
  { key: "beds_intact", label: "Beds Intact" },
  { key: "bathroom_clean", label: "Bathroom Clean" },
  { key: "windows_ok", label: "Windows OK" },
  { key: "floor_clean", label: "Floor Clean" },
];

interface ExistingChecklist {
  id: string;
  check_type: string;
  lights_working: boolean;
  fans_working: boolean;
  beds_intact: boolean;
  bathroom_clean: boolean;
  windows_ok: boolean;
  floor_clean: boolean;
  notes: string | null;
  created_at: string;
}

interface RoomChecklistFormProps {
  registrantId: string;
  roomId: string;
  roomName: string;
}

export const RoomChecklistForm = ({ registrantId, roomId, roomName }: RoomChecklistFormProps) => {
  const [checkType, setCheckType] = useState<"check_in" | "check_out">("check_in");
  const [values, setValues] = useState<Record<string, boolean>>({
    lights_working: false,
    fans_working: false,
    beds_intact: false,
    bathroom_clean: false,
    windows_ok: false,
    floor_clean: false,
  });
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [existing, setExisting] = useState<ExistingChecklist[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchExisting = async () => {
      const { data } = await supabase
        .from("camp_room_checklists" as any)
        .select("*")
        .eq("room_id", roomId)
        .order("created_at", { ascending: false });
      setExisting((data as any[]) || []);
      setLoading(false);
    };
    fetchExisting();
  }, [roomId]);

  const hasCheckIn = existing.some((c) => c.check_type === "check_in");
  const hasCheckOut = existing.some((c) => c.check_type === "check_out");

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const { error } = await supabase
        .from("camp_room_checklists" as any)
        .insert({
          room_id: roomId,
          submitted_by: registrantId,
          check_type: checkType,
          ...values,
          notes: notes.trim() || null,
        } as any);

      if (error) throw error;

      toast({ title: `${checkType === "check_in" ? "Check-In" : "Check-Out"} checklist submitted! ✅` });

      // Refresh
      const { data } = await supabase
        .from("camp_room_checklists" as any)
        .select("*")
        .eq("room_id", roomId)
        .order("created_at", { ascending: false });
      setExisting((data as any[]) || []);

      // Reset form
      setValues({
        lights_working: false, fans_working: false, beds_intact: false,
        bathroom_clean: false, windows_ok: false, floor_clean: false,
      });
      setNotes("");
    } catch (err: any) {
      toast({ title: "Error submitting checklist", description: err.message, variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) return null;

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <Card className="bg-card/60 backdrop-blur-md border-primary/10">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <ClipboardCheck className="h-5 w-5 text-primary" />
            <h4 className="font-semibold">Room Condition Checklist</h4>
            <span className="text-xs text-muted-foreground">({roomName})</span>
          </div>

          {/* Previously submitted checklists */}
          {existing.length > 0 && (
            <div className="mb-4 space-y-2">
              <span className="text-xs text-muted-foreground uppercase tracking-wider">Submitted:</span>
              {existing.map((c) => (
                <div key={c.id} className="bg-muted/50 rounded-lg p-3 text-sm space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Badge variant={c.check_type === "check_in" ? "default" : "secondary"} className="text-[10px]">
                      {c.check_type === "check_in" ? "Check-In" : "Check-Out"}
                    </Badge>
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {new Date(c.created_at).toLocaleString()}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-1">
                    {CHECKLIST_ITEMS.map((item) => (
                      <div key={item.key} className="flex items-center gap-1.5 text-xs">
                        {(c as any)[item.key] ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-green-500" />
                        ) : (
                          <XCircle className="h-3.5 w-3.5 text-red-400" />
                        )}
                        <span>{item.label}</span>
                      </div>
                    ))}
                  </div>
                  {c.notes && <p className="text-xs text-muted-foreground italic">{c.notes}</p>}
                </div>
              ))}
            </div>
          )}

          {/* New checklist form */}
          <div className="space-y-3">
            <div className="flex gap-2">
              <Button
                size="sm"
                variant={checkType === "check_in" ? "default" : "outline"}
                onClick={() => setCheckType("check_in")}
                className="flex-1 text-xs"
              >
                Check-In {hasCheckIn && "✓"}
              </Button>
              <Button
                size="sm"
                variant={checkType === "check_out" ? "default" : "outline"}
                onClick={() => setCheckType("check_out")}
                className="flex-1 text-xs"
              >
                Check-Out {hasCheckOut && "✓"}
              </Button>
            </div>

            <div className="space-y-2">
              {CHECKLIST_ITEMS.map((item) => (
                <div key={item.key} className="flex items-center justify-between">
                  <label className="text-sm">{item.label}</label>
                  <Switch
                    checked={values[item.key]}
                    onCheckedChange={(checked) => setValues((v) => ({ ...v, [item.key]: checked }))}
                  />
                </div>
              ))}
            </div>

            <Textarea
              placeholder="Additional notes (optional)..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="text-sm"
              rows={2}
            />

            <Button onClick={handleSubmit} disabled={isSubmitting} className="w-full gap-2">
              {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <ClipboardCheck className="h-4 w-4" />}
              Submit {checkType === "check_in" ? "Check-In" : "Check-Out"} Report
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};
