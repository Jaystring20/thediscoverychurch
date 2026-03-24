import { useState, useEffect, useCallback, useRef } from "react";
import { useIsMobile } from "@/hooks/use-mobile";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/hooks/use-toast";
import {
  Users, BedDouble, Swords, Briefcase, Download, Loader2, Plus, Trash2, Wand2, Pencil, Check, UserPlus, X, Clock, HelpCircle,
  ChevronDown, ArrowRightLeft, UserMinus, Search, DoorOpen, Shield, Crown, Printer, ClipboardCheck, MessageSquare, Star,
} from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { CampDashboardTour } from "./CampDashboardTour";
import { PrintableRoomRoster } from "./PrintableRoomRoster";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

// Types
interface Registrant {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  gender: string;
  campus_slug: string | null;
  branch_id: string | null;
  industry: string | null;
  created_at: string;
}

interface DormRoom {
  id: string;
  name: string;
  gender: string;
  capacity: number;
  is_reserved: boolean;
  label: string | null;
  leader_id: string | null;
  notes: string | null;
}

interface ActivityTeam {
  id: string;
  name: string;
}

interface DormAssignment {
  id: string;
  registrant_id: string;
  room_id: string;
}

interface ActivityAssignment {
  id: string;
  registrant_id: string;
  team_id: string;
}

interface Coordinator {
  id: string;
  user_id: string;
  email: string | null;
  full_name: string | null;
}

interface PendingCoordinator {
  id: string;
  email: string;
  created_at: string;
}

export const CampManagement = ({ isAdmin = true }: { isAdmin?: boolean }) => {
  const isMobile = useIsMobile();
  const { user } = useAuth();
  // Tab refs for tour anchoring
  const registrantsTabRef = useRef<HTMLButtonElement>(null);
  const dormsTabRef = useRef<HTMLButtonElement>(null);
  const teamsTabRef = useRef<HTMLButtonElement>(null);
  const industryTabRef = useRef<HTMLButtonElement>(null);
  const tabRefs = {
    registrants: registrantsTabRef,
    dorms: dormsTabRef,
    teams: teamsTabRef,
    industry: industryTabRef,
  };
  const [tourRestart, setTourRestart] = useState(0);
  const [activeTab, setActiveTab] = useState("registrants");
  const [checkins, setCheckins] = useState<{ id: string; registrant_id: string; checked_in_at: string | null; checked_out_at: string | null }[]>([]);
  const [checkinSearch, setCheckinSearch] = useState("");
  const [checkinFilter, setCheckinFilter] = useState("all");
  const [isBulkCheckingIn, setIsBulkCheckingIn] = useState(false);
  const [isBulkCheckingOut, setIsBulkCheckingOut] = useState(false);
  const [registrants, setRegistrants] = useState<Registrant[]>([]);
  const [dormRooms, setDormRooms] = useState<DormRoom[]>([]);
  const [activityTeams, setActivityTeams] = useState<ActivityTeam[]>([]);
  const [dormAssignments, setDormAssignments] = useState<DormAssignment[]>([]);
  const [activityAssignments, setActivityAssignments] = useState<ActivityAssignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterGender, setFilterGender] = useState("all");
  const [filterCampus, setFilterCampus] = useState("all");
  const [filterIndustry, setFilterIndustry] = useState("all");
  const [registrantSearch, setRegistrantSearch] = useState("");
  // Dorm room form
  const [newRoomName, setNewRoomName] = useState("");
  const [newRoomGender, setNewRoomGender] = useState("male");
  const [newRoomCapacity, setNewRoomCapacity] = useState("4");
  const [isAssigningDorms, setIsAssigningDorms] = useState(false);
  const [isAssigningTeams, setIsAssigningTeams] = useState(false);
  const [showAutoAssignConfirm, setShowAutoAssignConfirm] = useState(false);
  // Bulk add rooms
  const [bulkCount, setBulkCount] = useState("18");
  const [bulkGender, setBulkGender] = useState("male");
  const [bulkCapacity, setBulkCapacity] = useState("4");
  const [isBulkAdding, setIsBulkAdding] = useState(false);
  // Team editing
  const [editingTeamId, setEditingTeamId] = useState<string | null>(null);
  const [editingTeamName, setEditingTeamName] = useState("");
  // Coordinator management (admin only)
  const [coordinators, setCoordinators] = useState<Coordinator[]>([]);
  const [pendingCoordinators, setPendingCoordinators] = useState<PendingCoordinator[]>([]);
  const [coordEmail, setCoordEmail] = useState("");
  const [isAssigningCoord, setIsAssigningCoord] = useState(false);
  const [deletingCoord, setDeletingCoord] = useState<{ id: string; name: string } | null>(null);
  const [deletingPending, setDeletingPending] = useState<{ id: string; email: string } | null>(null);
  // Room reservation & manual assignment
  const [editingRoomLabel, setEditingRoomLabel] = useState<string | null>(null);
  const [roomLabelValue, setRoomLabelValue] = useState("");
  const [editingRoomName, setEditingRoomName] = useState<string | null>(null);
  const [roomNameValue, setRoomNameValue] = useState("");
  const [addingCamperToRoom, setAddingCamperToRoom] = useState<string | null>(null);
  const [camperSearch, setCamperSearch] = useState("");
  const [dormSearch, setDormSearch] = useState("");
  const [movingCamper, setMovingCamper] = useState<{ assignmentId: string; registrantId: string; fromRoomId: string } | null>(null);
  const [unassignedOpen, setUnassignedOpen] = useState(true);
  const [rosterOpen, setRosterOpen] = useState(false);
  const [roomChecklists, setRoomChecklists] = useState<Record<string, { checkIn: boolean; checkOut: boolean }>>({});
  const [editingRoomNotes, setEditingRoomNotes] = useState<string | null>(null);
  const [roomNotesValue, setRoomNotesValue] = useState("");
  // Delete & Edit registrant
  const [deletingRegistrant, setDeletingRegistrant] = useState<{ id: string; name: string } | null>(null);
  const [editingRegistrant, setEditingRegistrant] = useState<Registrant | null>(null);
  const [editForm, setEditForm] = useState({ name: "", email: "", phone: "", gender: "", campus_slug: "", industry: "", expectations: "" });
  const [isDeletingReg, setIsDeletingReg] = useState(false);
  const [isSavingEdit, setIsSavingEdit] = useState(false);
  // Add registrant form
  const [showAddForm, setShowAddForm] = useState(false);
  const [addForm, setAddForm] = useState({ name: "", email: "", phone: "", gender: "female", campus_slug: "", industry: "" });
  const [isAddingReg, setIsAddingReg] = useState(false);
  // Feedback
  const [feedbackData, setFeedbackData] = useState<any[]>([]);
  const [feedbackLoading, setFeedbackLoading] = useState(false);

  const campusBranches = [
    { slug: "ago-iwoye", name: "Ago-Iwoye", branch_id: "6cc4265c-794d-463d-af09-ffdb01039d30" },
    { slug: "bodija", name: "Bodija", branch_id: "3884387f-01b4-4d8b-80fa-ac705df04ec4" },
    { slug: "ekiti", name: "Ekiti", branch_id: "9f07898c-61cb-481b-a210-4e213c30cbb2" },
    { slug: "lagos", name: "Lagos", branch_id: "cc0392f7-112d-48c1-9d56-3c0816b4d828" },
    { slug: "ring-road", name: "Ring Road", branch_id: "61911b4e-2081-483d-909b-12a1f9c94042" },
    { slug: "ui", name: "UI (University of Ibadan)", branch_id: "e37b7481-6521-4c18-88da-638c37734359" },
  ];

  const handleAddRegistrant = async () => {
    if (!addForm.name.trim() || !addForm.email.trim() || !addForm.gender) {
      toast({ title: "Please fill in name, email, and gender", variant: "destructive" });
      return;
    }
    setIsAddingReg(true);
    try {
      const campus = campusBranches.find(c => c.slug === addForm.campus_slug);
      const { error } = await supabase.from("camp_registrants" as any).insert({
        name: addForm.name.trim(),
        email: addForm.email.trim().toLowerCase(),
        phone: addForm.phone.trim() || null,
        gender: addForm.gender,
        campus_slug: addForm.campus_slug || null,
        branch_id: campus?.branch_id || null,
        industry: addForm.industry.trim() || null,
      } as any);
      if (error) throw error;
      toast({ title: `${addForm.name.trim()} registered! ✅` });
      setAddForm({ name: "", email: "", phone: "", gender: "female", campus_slug: "", industry: "" });
      setShowAddForm(false);
      await fetchAll();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setIsAddingReg(false);
    }
  };

  const fetchAll = useCallback(async () => {
    setLoading(true);
    const [r, dr, at, da, aa, cl, ci] = await Promise.all([
      supabase.from("camp_registrants" as any).select("*").order("created_at", { ascending: false }),
      supabase.from("camp_dorm_rooms" as any).select("*").order("name"),
      supabase.from("camp_activity_teams" as any).select("*").order("name"),
      supabase.from("camp_dorm_assignments" as any).select("*"),
      supabase.from("camp_activity_assignments" as any).select("*"),
      supabase.from("camp_room_checklists" as any).select("room_id, check_type"),
      supabase.from("camp_checkins" as any).select("*"),
    ]);
    setRegistrants((r.data as any) || []);
    setDormRooms((dr.data as any) || []);
    setActivityTeams((at.data as any) || []);
    setDormAssignments((da.data as any) || []);
    setActivityAssignments((aa.data as any) || []);
    setCheckins((ci.data as any) || []);

    // Build checklist status map
    const clMap: Record<string, { checkIn: boolean; checkOut: boolean }> = {};
    for (const c of (cl.data as any[]) || []) {
      if (!clMap[c.room_id]) clMap[c.room_id] = { checkIn: false, checkOut: false };
      if (c.check_type === "check_in") clMap[c.room_id].checkIn = true;
      if (c.check_type === "check_out") clMap[c.room_id].checkOut = true;
    }
    setRoomChecklists(clMap);

    setLoading(false);
  }, []);

  const fetchFeedback = useCallback(async () => {
    setFeedbackLoading(true);
    const { data } = await supabase.from("camp_feedback" as any).select("*");
    setFeedbackData((data as any[]) || []);
    setFeedbackLoading(false);
  }, []);

  const fetchCoordinators = useCallback(async () => {
    if (!isAdmin) return;
    const [rolesRes, pendingRes] = await Promise.all([
      supabase.from("user_roles" as any).select("id, user_id, role").eq("role", "camp_coordinator"),
      supabase.from("pending_camp_coordinators" as any).select("*"),
    ]);
    
    const roles = (rolesRes.data as any[]) || [];
    // Fetch profile info for each coordinator
    const coordsWithProfiles: Coordinator[] = [];
    for (const role of roles) {
      const { data: profile } = await supabase.from("profiles").select("email, full_name").eq("id", role.user_id).single();
      coordsWithProfiles.push({
        id: role.id,
        user_id: role.user_id,
        email: profile?.email || null,
        full_name: profile?.full_name || null,
      });
    }
    setCoordinators(coordsWithProfiles);
    setPendingCoordinators((pendingRes.data as any[]) || []);
  }, [isAdmin]);

  useEffect(() => { fetchAll(); fetchCoordinators(); fetchFeedback(); }, [fetchAll, fetchCoordinators, fetchFeedback]);

  const handleAssignCoordinator = async () => {
    if (!coordEmail.trim()) return;
    setIsAssigningCoord(true);
    try {
      // Check if user exists in profiles
      const { data: profile } = await supabase
        .from("profiles")
        .select("id, email")
        .eq("email", coordEmail.trim().toLowerCase())
        .single();

      if (profile) {
        // Check if already a coordinator
        const existing = coordinators.find((c) => c.user_id === profile.id);
        if (existing) {
          toast({ title: "Already a coordinator", variant: "destructive" });
          return;
        }
        // Assign role directly
        const { error } = await supabase.from("user_roles" as any).insert({
          user_id: profile.id,
          role: "camp_coordinator",
        } as any);
        if (error) throw error;
        toast({ title: "Coordinator assigned! ✅" });
        // Fire-and-forget email notification
        supabase.functions.invoke('notify-camp-coordinator', {
          body: { email: coordEmail.trim().toLowerCase(), isPending: false }
        }).catch((e) => console.warn("Failed to send coordinator email:", e));
      } else {
        // Check if already pending
        const existing = pendingCoordinators.find((p) => p.email === coordEmail.trim().toLowerCase());
        if (existing) {
          toast({ title: "Already pending", variant: "destructive" });
          return;
        }
        // Add to pending table
        const { error } = await supabase.from("pending_camp_coordinators" as any).insert({
          email: coordEmail.trim().toLowerCase(),
          assigned_by: user?.id,
        } as any);
        if (error) throw error;
        toast({ title: "Invite saved! Role will be assigned when they sign up. 📨" });
        // Fire-and-forget email notification
        supabase.functions.invoke('notify-camp-coordinator', {
          body: { email: coordEmail.trim().toLowerCase(), isPending: true }
        }).catch((e) => console.warn("Failed to send coordinator email:", e));
      }
      setCoordEmail("");
      await fetchCoordinators();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setIsAssigningCoord(false);
    }
  };

  const handleRemoveCoordinator = async (roleId: string) => {
    const { error } = await supabase.from("user_roles" as any).delete().eq("id", roleId);
    if (error) {
      toast({ title: "Error removing", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Coordinator removed" });
      fetchCoordinators();
    }
  };

  const handleCancelPending = async (id: string) => {
    const { error } = await supabase.from("pending_camp_coordinators" as any).delete().eq("id", id);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Pending invite cancelled" });
      fetchCoordinators();
    }
  };

  // Toggle room reservation
  const handleToggleReserved = async (room: DormRoom) => {
    const { error } = await supabase.from("camp_dorm_rooms" as any).update({ is_reserved: !room.is_reserved } as any).eq("id", room.id);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      fetchAll();
      toast({ title: room.is_reserved ? "Room unreserved" : "Room reserved ✨" });
    }
  };

  // Update room name
  const handleSaveRoomName = async (roomId: string) => {
    const trimmed = roomNameValue.trim();
    if (!trimmed) {
      toast({ title: "Error", description: "Room name cannot be empty", variant: "destructive" });
      return;
    }
    const { error } = await supabase.from("camp_dorm_rooms" as any).update({ name: trimmed } as any).eq("id", roomId);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      setEditingRoomName(null);
      setRoomNameValue("");
      fetchAll();
    }
  };

  // Update room label
  const handleSaveLabel = async (roomId: string) => {
    const { error } = await supabase.from("camp_dorm_rooms" as any).update({ label: roomLabelValue.trim() || null } as any).eq("id", roomId);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      setEditingRoomLabel(null);
      setRoomLabelValue("");
      fetchAll();
    }
  };

  // Update room gender
  const handleChangeRoomGender = async (roomId: string, newGender: string) => {
    const { error } = await supabase.from("camp_dorm_rooms" as any).update({ gender: newGender } as any).eq("id", roomId);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Updated", description: `Room gender changed to ${newGender}` });
      fetchAll();
    }
  };

  // Update room notes
  const handleSaveNotes = async (roomId: string) => {
    const { error } = await supabase.from("camp_dorm_rooms" as any).update({ notes: roomNotesValue.trim() || null } as any).eq("id", roomId);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      setEditingRoomNotes(null);
      setRoomNotesValue("");
      fetchAll();
    }
  };

  // Manual assign camper to room
  const handleManualAssign = async (registrantId: string, roomId: string) => {
    const { error } = await supabase.from("camp_dorm_assignments" as any).insert({ registrant_id: registrantId, room_id: roomId } as any);
    if (error) {
      toast({ title: "Error assigning", description: error.message, variant: "destructive" });
    } else {
      setAddingCamperToRoom(null);
      setCamperSearch("");
      fetchAll();
      toast({ title: "Camper assigned! ✅" });
    }
  };

  // Unassign camper from room
  const handleUnassign = async (assignmentId: string, registrantId: string, roomId: string) => {
    // If this camper is the room leader, clear leader_id
    const room = dormRooms.find((r) => r.id === roomId);
    if (room?.leader_id === registrantId) {
      await supabase.from("camp_dorm_rooms" as any).update({ leader_id: null } as any).eq("id", roomId);
    }
    const { error } = await supabase.from("camp_dorm_assignments" as any).delete().eq("id", assignmentId);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      fetchAll();
      toast({ title: "Camper unassigned" });
    }
  };

  // Move camper to different room
  const handleMoveCamper = async (newRoomId: string) => {
    if (!movingCamper) return;
    // If this camper is the leader of the old room, clear leader_id
    const oldRoom = dormRooms.find((r) => r.id === movingCamper.fromRoomId);
    if (oldRoom?.leader_id === movingCamper.registrantId) {
      await supabase.from("camp_dorm_rooms" as any).update({ leader_id: null } as any).eq("id", movingCamper.fromRoomId);
    }
    // Delete old, insert new
    await supabase.from("camp_dorm_assignments" as any).delete().eq("id", movingCamper.assignmentId);
    const { error } = await supabase.from("camp_dorm_assignments" as any).insert({ registrant_id: movingCamper.registrantId, room_id: newRoomId } as any);
    if (error) {
      toast({ title: "Error moving", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Camper moved! ✅" });
    }
    setMovingCamper(null);
    fetchAll();
  };

  // Set room leader
  const handleSetRoomLeader = async (roomId: string, registrantId: string) => {
    const room = dormRooms.find((r) => r.id === roomId);
    const newLeaderId = room?.leader_id === registrantId ? null : registrantId;
    const { error } = await supabase.from("camp_dorm_rooms" as any).update({ leader_id: newLeaderId } as any).eq("id", roomId);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      fetchAll();
      toast({ title: newLeaderId ? "Room leader assigned! 👑" : "Room leader removed" });
    }
  };
  // Delete registrant with cascading removal
  const handleDeleteRegistrant = async (id: string) => {
    setIsDeletingReg(true);
    try {
      await supabase.from("camp_dorm_assignments" as any).delete().eq("registrant_id", id);
      await supabase.from("camp_activity_assignments" as any).delete().eq("registrant_id", id);
      // Clear leader_id on any room where this registrant was leader
      const leaderRooms = dormRooms.filter((r) => r.leader_id === id);
      for (const room of leaderRooms) {
        await supabase.from("camp_dorm_rooms" as any).update({ leader_id: null } as any).eq("id", room.id);
      }
      const { error } = await supabase.from("camp_registrants" as any).delete().eq("id", id);
      if (error) throw error;
      await fetchAll();
      toast({ title: "Registrant deleted ✅" });
    } catch (err: any) {
      toast({ title: "Error deleting", description: err.message, variant: "destructive" });
    } finally {
      setIsDeletingReg(false);
      setDeletingRegistrant(null);
    }
  };

  // Edit registrant
  const openEditDialog = (r: Registrant) => {
    setEditingRegistrant(r);
    setEditForm({
      name: r.name,
      email: r.email,
      phone: r.phone || "",
      gender: r.gender,
      campus_slug: r.campus_slug || "",
      industry: r.industry || "",
      expectations: "",
    });
    // Fetch expectations
    supabase.from("camp_registrants" as any).select("expectations").eq("id", r.id).single().then(({ data }) => {
      if (data) setEditForm((prev) => ({ ...prev, expectations: (data as any).expectations || "" }));
    });
  };

  const handleSaveEdit = async () => {
    if (!editingRegistrant) return;
    setIsSavingEdit(true);
    try {
      const updates: any = {
        name: editForm.name.trim(),
        email: editForm.email.trim(),
        phone: editForm.phone.trim() || null,
        gender: editForm.gender,
        campus_slug: editForm.campus_slug || null,
        industry: editForm.industry.trim() || null,
        expectations: editForm.expectations.trim() || null,
      };
      const { error } = await supabase.from("camp_registrants" as any).update(updates).eq("id", editingRegistrant.id);
      if (error) throw error;

      // Warn if gender changed and has dorm assignment
      if (editForm.gender !== editingRegistrant.gender) {
        const hasDorm = dormAssignments.some((a) => a.registrant_id === editingRegistrant.id);
        if (hasDorm) {
          toast({ title: "⚠️ Gender changed", description: "This camper may need to be moved to a different room." });
        }
      }

      await fetchAll();
      toast({ title: "Registrant updated ✅" });
      setEditingRegistrant(null);
    } catch (err: any) {
      toast({ title: "Error saving", description: err.message, variant: "destructive" });
    } finally {
      setIsSavingEdit(false);
    }
  };

  const filtered = registrants.filter((r) => {
    if (filterGender !== "all" && r.gender !== filterGender) return false;
    if (filterCampus !== "all" && r.campus_slug !== filterCampus) return false;
    if (filterIndustry !== "all" && r.industry !== filterIndustry) return false;
    if (registrantSearch.trim()) {
      const q = registrantSearch.toLowerCase();
      if (!r.name.toLowerCase().includes(q) && !r.email.toLowerCase().includes(q) && !(r.phone || "").toLowerCase().includes(q)) return false;
    }
    return true;
  });

  const uniqueCampuses = [...new Set(registrants.map((r) => r.campus_slug).filter(Boolean))] as string[];
  const uniqueIndustries = [...new Set(registrants.map((r) => r.industry).filter(Boolean))] as string[];

  // CSV Export
  const exportCSV = () => {
    const headers = ["Name", "Email", "Phone", "Gender", "Campus", "Industry", "Submitted"];
    const rows = filtered.map((r) => [
      r.name, r.email, r.phone || "", r.gender, r.campus_slug || "", r.industry || "",
      new Date(r.created_at).toLocaleDateString(),
    ]);
    const csv = [headers, ...rows].map((row) => row.map((c) => `"${c}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "camp-registrants.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  // Bulk add rooms
  const handleBulkAddRooms = async () => {
    const count = parseInt(bulkCount) || 0;
    const cap = parseInt(bulkCapacity) || 4;
    if (count <= 0 || count > 100) {
      toast({ title: "Enter a valid count (1-100)", variant: "destructive" });
      return;
    }
    setIsBulkAdding(true);
    try {
      // Find highest existing number for this gender to avoid name collisions
      const prefix = bulkGender === "male" ? "Male Room" : bulkGender === "female" ? "Female Room" : "Family Room";
      const existing = dormRooms
        .filter((r) => r.gender === bulkGender && r.name.startsWith(prefix))
        .map((r) => parseInt(r.name.replace(prefix, "").trim()) || 0);
      const startNum = existing.length > 0 ? Math.max(...existing) + 1 : 1;

      const rooms = Array.from({ length: count }, (_, i) => ({
        name: `${prefix} ${startNum + i}`,
        gender: bulkGender,
        capacity: cap,
      }));

      const { error } = await supabase.from("camp_dorm_rooms" as any).insert(rooms as any);
      if (error) throw error;

      await fetchAll();
      toast({ title: `${count} ${bulkGender} rooms added! 🏠` });
    } catch (err: any) {
      toast({ title: "Error adding rooms", description: err.message, variant: "destructive" });
    } finally {
      setIsBulkAdding(false);
    }
  };

  // Add dorm room
  const handleAddRoom = async () => {
    if (!newRoomName.trim()) return;
    const { error } = await supabase.from("camp_dorm_rooms" as any).insert({
      name: newRoomName.trim(),
      gender: newRoomGender,
      capacity: parseInt(newRoomCapacity) || 4,
    } as any);
    if (error) {
      toast({ title: "Error adding room", description: error.message, variant: "destructive" });
    } else {
      setNewRoomName("");
      fetchAll();
      toast({ title: "Room added!" });
    }
  };

  // Delete dorm room
  const handleDeleteRoom = async (id: string) => {
    await supabase.from("camp_dorm_assignments" as any).delete().eq("room_id", id);
    await supabase.from("camp_dorm_rooms" as any).delete().eq("id", id);
    fetchAll();
    toast({ title: "Room deleted" });
  };

  // Auto-assign dorms
  const autoAssignDorms = async () => {
    if (dormRooms.length === 0) {
      toast({ title: "No rooms configured", variant: "destructive" });
      return;
    }
    setIsAssigningDorms(true);
    try {
      // Build set of already-assigned registrant IDs (don't touch them)
      const alreadyAssignedIds = new Set(dormAssignments.map((a) => a.registrant_id));

      // Build existing room occupancy from current assignments
      const existingRoomOccupants: Record<string, string[]> = {};
      for (const a of dormAssignments) {
        if (!existingRoomOccupants[a.room_id]) existingRoomOccupants[a.room_id] = [];
        existingRoomOccupants[a.room_id].push(a.registrant_id);
      }

      for (const gender of ["male", "female"] as const) {
        const genderRooms = dormRooms.filter((r) => r.gender === gender && !r.is_reserved);
        // Only pick registrants who are NOT already assigned anywhere
        const unassignedRegs = registrants.filter((r) => r.gender === gender && !alreadyAssignedIds.has(r.id));

        if (genderRooms.length === 0 || unassignedRegs.length === 0) continue;

        // Group unassigned registrants by campus
        const byCampus: Record<string, Registrant[]> = {};
        for (const reg of unassignedRegs) {
          const key = reg.campus_slug || "unknown";
          if (!byCampus[key]) byCampus[key] = [];
          byCampus[key].push(reg);
        }

        const campusKeys = Object.keys(byCampus);
        const newAssignments: { registrant_id: string; room_id: string }[] = [];
        let campusIdx = 0;

        for (const room of genderRooms) {
          // Start with existing campus counts for this room
          const roomCampusCount: Record<string, number> = {};
          const existingOccupants = existingRoomOccupants[room.id] || [];
          for (const regId of existingOccupants) {
            const reg = registrants.find((r) => r.id === regId);
            const campus = reg?.campus_slug || "unknown";
            roomCampusCount[campus] = (roomCampusCount[campus] || 0) + 1;
          }

          let filled = existingOccupants.length;
          let attempts = 0;
          const maxAttempts = unassignedRegs.length + campusKeys.length * 2;

          while (filled < room.capacity && attempts < maxAttempts) {
            const campus = campusKeys[campusIdx % campusKeys.length];
            campusIdx++;
            attempts++;

            // Ring Road: allow max 2 per room; all others: max 1
            const maxPerRoom = campus === "ring-road" ? 2 : 1;
            const currentCount = roomCampusCount[campus] || 0;
            if (currentCount >= maxPerRoom) continue;

            const available = byCampus[campus]?.filter(
              (r) => !newAssignments.some((a) => a.registrant_id === r.id)
            );
            if (!available || available.length === 0) continue;

            newAssignments.push({ registrant_id: available[0].id, room_id: room.id });
            roomCampusCount[campus] = currentCount + 1;
            filled++;
          }
        }

        if (newAssignments.length > 0) {
          await supabase.from("camp_dorm_assignments" as any).insert(newAssignments as any);
        }
      }

      await fetchAll();
      toast({ title: "Dorm rooms auto-assigned! 🏠" });
    } catch (err: any) {
      toast({ title: "Assignment error", description: err.message, variant: "destructive" });
    } finally {
      setIsAssigningDorms(false);
    }
  };

  // Auto-assign activity teams
  const autoAssignTeams = async () => {
    if (activityTeams.length === 0) {
      toast({ title: "No activity teams found", variant: "destructive" });
      return;
    }
    setIsAssigningTeams(true);
    try {
      // Clear existing
      await supabase.from("camp_activity_assignments" as any).delete().neq("id", "00000000-0000-0000-0000-000000000000");

      // Separate by gender, sort each by campus
      const males = registrants.filter((r) => r.gender === "male").sort((a, b) => (a.campus_slug || "").localeCompare(b.campus_slug || ""));
      const females = registrants.filter((r) => r.gender === "female").sort((a, b) => (a.campus_slug || "").localeCompare(b.campus_slug || ""));

      // Interleave
      const queue: Registrant[] = [];
      const maxLen = Math.max(males.length, females.length);
      for (let i = 0; i < maxLen; i++) {
        if (i < males.length) queue.push(males[i]);
        if (i < females.length) queue.push(females[i]);
      }

      // Round-robin into teams
      const assignments: { registrant_id: string; team_id: string }[] = [];
      queue.forEach((reg, idx) => {
        const team = activityTeams[idx % activityTeams.length];
        assignments.push({ registrant_id: reg.id, team_id: team.id });
      });

      if (assignments.length > 0) {
        await supabase.from("camp_activity_assignments" as any).insert(assignments as any);
      }

      await fetchAll();
      toast({ title: "Activity teams auto-assigned! 🎯" });
    } catch (err: any) {
      toast({ title: "Assignment error", description: err.message, variant: "destructive" });
    } finally {
      setIsAssigningTeams(false);
    }
  };

  // Rename activity team
  const handleRenameTeam = async (teamId: string) => {
    if (!editingTeamName.trim()) return;
    const { error } = await supabase.from("camp_activity_teams" as any).update({ name: editingTeamName.trim() } as any).eq("id", teamId);
    if (error) {
      toast({ title: "Error renaming team", description: error.message, variant: "destructive" });
    } else {
      setEditingTeamId(null);
      setEditingTeamName("");
      fetchAll();
      toast({ title: "Team renamed! ✏️" });
    }
  };

  // Helper: get registrant name by id
  const getName = (id: string) => registrants.find((r) => r.id === id)?.name || "Unknown";
  const getCampus = (id: string) => registrants.find((r) => r.id === id)?.campus_slug || "—";

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <CampDashboardTour
        tabRefs={tabRefs}
        onTabChange={(tab) => setActiveTab(tab)}
        restartTrigger={tourRestart}
      />
      {/* Coordinator Management (Admin only) */}
      {isAdmin && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <UserPlus className="h-5 w-5" /> Camp Coordinators
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2 items-end">
              <div className="flex-1 max-w-sm">
                <label className="text-xs font-medium block mb-1">Add coordinator by email</label>
                <Input
                  placeholder="email@example.com"
                  value={coordEmail}
                  onChange={(e) => setCoordEmail(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAssignCoordinator()}
                  type="email"
                />
              </div>
              <Button onClick={handleAssignCoordinator} disabled={isAssigningCoord} size="sm" className="gap-1">
                {isAssigningCoord ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
                Assign
              </Button>
            </div>

            {(coordinators.length > 0 || pendingCoordinators.length > 0) && (
              <div className="space-y-2">
                {coordinators.map((c) => (
                  <div key={c.id} className="flex items-center justify-between p-2 rounded-md bg-muted/50">
                    <div className="flex items-center gap-2">
                      <Badge variant="default" className="text-xs">Active</Badge>
                      <span className="text-sm font-medium">{c.full_name || c.email || "Unknown"}</span>
                      {c.full_name && c.email && <span className="text-xs text-muted-foreground">({c.email})</span>}
                    </div>
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setDeletingCoord({ id: c.id, name: c.full_name || c.email || "Unknown" })}>
                      <X className="h-3.5 w-3.5 text-destructive" />
                    </Button>
                  </div>
                ))}
                {pendingCoordinators.map((p) => (
                  <div key={p.id} className="flex items-center justify-between p-2 rounded-md bg-muted/30 border border-dashed">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs gap-1"><Clock className="h-3 w-3" /> Pending</Badge>
                      <span className="text-sm">{p.email}</span>
                    </div>
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setDeletingPending({ id: p.id, email: p.email })}>
                      <X className="h-3.5 w-3.5 text-destructive" />
                    </Button>
                  </div>
                ))}
              </div>
            )}

            {coordinators.length === 0 && pendingCoordinators.length === 0 && (
              <p className="text-sm text-muted-foreground">No coordinators assigned yet.</p>
            )}
          </CardContent>
        </Card>
      )}

    <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
      <div className="flex items-center gap-2">
        <TabsList className="flex w-full max-w-3xl overflow-x-auto [&>*]:shrink-0">
          <TabsTrigger ref={registrantsTabRef} value="registrants" className="gap-1.5 px-3">
            <Users className="h-4 w-4" />
            <span className="hidden sm:inline">Registrants</span>
          </TabsTrigger>
          <TabsTrigger ref={dormsTabRef} value="dorms" className="gap-1.5">
            <BedDouble className="h-4 w-4" />
            <span className="hidden sm:inline">Dorms</span>
          </TabsTrigger>
          <TabsTrigger ref={teamsTabRef} value="teams" className="gap-1.5">
            <Swords className="h-4 w-4" />
            <span className="hidden sm:inline">Teams</span>
          </TabsTrigger>
          <TabsTrigger ref={industryTabRef} value="industry" className="gap-1.5">
            <Briefcase className="h-4 w-4" />
            <span className="hidden sm:inline">Industry</span>
          </TabsTrigger>
          <TabsTrigger value="checkin" className="gap-1.5">
            <ClipboardCheck className="h-4 w-4" />
            <span className="hidden sm:inline">Check-In</span>
          </TabsTrigger>
          <TabsTrigger value="feedback" className="gap-1.5">
            <MessageSquare className="h-4 w-4" />
            <span className="hidden sm:inline">Feedback</span>
          </TabsTrigger>
        </TabsList>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-muted-foreground hover:text-foreground"
          onClick={() => setTourRestart((v) => v + 1)}
          title="Restart guided tour"
        >
          <HelpCircle className="h-4 w-4" />
        </Button>
      </div>

      {/* REGISTRANTS */}
      <TabsContent value="registrants">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between flex-wrap gap-3">
              <CardTitle>Camp Registrants ({registrants.length})</CardTitle>
              <div className="flex gap-2">
                <Button onClick={() => setShowAddForm(!showAddForm)} variant={showAddForm ? "secondary" : "default"} size="sm" className="gap-2">
                  <UserPlus className="h-4 w-4" /> {showAddForm ? "Cancel" : "Add Registrant"}
                </Button>
                <Button onClick={exportCSV} variant="outline" size="sm" className="gap-2">
                  <Download className="h-4 w-4" /> Export CSV
                </Button>
              </div>
            </div>

            {showAddForm && (
              <Card className="mt-3 border-dashed border-2 border-primary/30 bg-primary/5">
                <CardContent className="pt-4 pb-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    <div>
                      <Label className="text-xs">Name *</Label>
                      <Input placeholder="Full name" value={addForm.name} onChange={e => setAddForm(f => ({ ...f, name: e.target.value }))} />
                    </div>
                    <div>
                      <Label className="text-xs">Email *</Label>
                      <Input type="email" placeholder="Email" value={addForm.email} onChange={e => setAddForm(f => ({ ...f, email: e.target.value }))} />
                    </div>
                    <div>
                      <Label className="text-xs">Phone</Label>
                      <Input placeholder="Phone number" value={addForm.phone} onChange={e => setAddForm(f => ({ ...f, phone: e.target.value }))} />
                    </div>
                    <div>
                      <Label className="text-xs">Gender *</Label>
                      <Select value={addForm.gender} onValueChange={v => setAddForm(f => ({ ...f, gender: v }))}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="male">Male</SelectItem>
                          <SelectItem value="female">Female</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-xs">Campus</Label>
                      <Select value={addForm.campus_slug} onValueChange={v => setAddForm(f => ({ ...f, campus_slug: v }))}>
                        <SelectTrigger><SelectValue placeholder="Select campus" /></SelectTrigger>
                        <SelectContent>
                          {campusBranches.map(c => <SelectItem key={c.slug} value={c.slug}>{c.name}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-xs">Industry</Label>
                      <Input placeholder="e.g. Healthcare" value={addForm.industry} onChange={e => setAddForm(f => ({ ...f, industry: e.target.value }))} />
                    </div>
                  </div>
                  <Button onClick={handleAddRegistrant} disabled={isAddingReg} className="mt-3 gap-2" size="sm">
                    {isAddingReg ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                    Register Camper
                  </Button>
                </CardContent>
              </Card>
            )}

            <div className="flex flex-wrap gap-2 mt-3">
              <div className="relative w-full sm:w-60">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name, email, phone..."
                  value={registrantSearch}
                  onChange={(e) => setRegistrantSearch(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Select value={filterGender} onValueChange={setFilterGender}>
                <SelectTrigger className="w-full sm:w-32"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Genders</SelectItem>
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterCampus} onValueChange={setFilterCampus}>
                <SelectTrigger className="w-full sm:w-40"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Campuses</SelectItem>
                  {uniqueCampuses.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={filterIndustry} onValueChange={setFilterIndustry}>
                <SelectTrigger className="w-full sm:w-40"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Industries</SelectItem>
                  {uniqueIndustries.map((ind) => <SelectItem key={ind} value={ind}>{ind}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              {isMobile ? (
                <div className="space-y-2">
                  {filtered.map((r) => (
                    <div key={r.id} className="rounded-lg border bg-card p-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-sm">{r.name}</span>
                        <div className="flex items-center gap-1">
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEditDialog(r)}>
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setDeletingRegistrant({ id: r.id, name: r.name })}>
                            <Trash2 className="h-3.5 w-3.5 text-destructive" />
                          </Button>
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground truncate">{r.email}</p>
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge variant={r.gender === "male" ? "default" : "secondary"} className="text-xs">
                          {r.gender}
                        </Badge>
                        {r.campus_slug && <span className="text-xs text-muted-foreground">{r.campus_slug}</span>}
                        {r.industry && <span className="text-xs text-muted-foreground">· {r.industry}</span>}
                      </div>
                    </div>
                  ))}
                  {filtered.length === 0 && (
                    <p className="text-center text-muted-foreground py-8">No registrants found.</p>
                  )}
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Gender</TableHead>
                      <TableHead>Campus</TableHead>
                      <TableHead>Industry</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead className="w-20">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.map((r) => (
                      <TableRow key={r.id}>
                        <TableCell className="font-medium">{r.name}</TableCell>
                        <TableCell>{r.email}</TableCell>
                        <TableCell>
                          <Badge variant={r.gender === "male" ? "default" : "secondary"}>
                            {r.gender}
                          </Badge>
                        </TableCell>
                        <TableCell>{r.campus_slug || "—"}</TableCell>
                        <TableCell>{r.industry || "—"}</TableCell>
                        <TableCell className="text-muted-foreground text-sm">
                          {new Date(r.created_at).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEditDialog(r)}>
                              <Pencil className="h-3.5 w-3.5" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setDeletingRegistrant({ id: r.id, name: r.name })}>
                              <Trash2 className="h-3.5 w-3.5 text-destructive" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                    {filtered.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                          No registrants found.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              )}
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      {/* DORMS */}
      <TabsContent value="dorms">
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <CardTitle>Dorm Room Management</CardTitle>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search rooms or campers…"
                      value={dormSearch}
                      onChange={(e) => setDormSearch(e.target.value)}
                      className="pl-8 w-full sm:w-56 h-9"
                    />
                  </div>
                  <Button variant="outline" size="sm" className="gap-1.5" onClick={() => setRosterOpen(true)}>
                    <Printer className="h-4 w-4" /> Print Roster
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Bulk add rooms */}
              <div className="p-4 rounded-lg border border-dashed border-primary/30 bg-primary/5 space-y-3">
                <h4 className="text-sm font-semibold flex items-center gap-2">
                  <Plus className="h-4 w-4" /> Bulk Add Rooms
                </h4>
                <div className="flex flex-wrap gap-2 items-end">
                  <div>
                    <label className="text-xs font-medium block mb-1">How many?</label>
                    <Input
                      type="number"
                      value={bulkCount}
                      onChange={(e) => setBulkCount(e.target.value)}
                      className="w-24"
                      min={1}
                      max={100}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium block mb-1">Gender</label>
                    <Select value={bulkGender} onValueChange={setBulkGender}>
                      <SelectTrigger className="w-28"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="male">Male</SelectItem>
                        <SelectItem value="female">Female</SelectItem>
                        <SelectItem value="family">Family</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-xs font-medium block mb-1">Capacity</label>
                    <Input
                      type="number"
                      value={bulkCapacity}
                      onChange={(e) => setBulkCapacity(e.target.value)}
                      className="w-20"
                      min={1}
                    />
                  </div>
                  <Button onClick={handleBulkAddRooms} disabled={isBulkAdding} size="sm" className="gap-1">
                    {isBulkAdding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                    Generate Rooms
                  </Button>
                </div>
              </div>

              {/* Add single room form */}
              <div className="flex flex-wrap gap-2 items-end">
                <div>
                  <label className="text-xs font-medium block mb-1">Room Name</label>
                  <Input
                    placeholder="e.g. Male Room 1"
                    value={newRoomName}
                    onChange={(e) => setNewRoomName(e.target.value)}
                    className="w-48"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium block mb-1">Gender</label>
                  <Select value={newRoomGender} onValueChange={setNewRoomGender}>
                    <SelectTrigger className="w-28"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                      <SelectItem value="family">Family</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-xs font-medium block mb-1">Capacity</label>
                  <Input
                    type="number"
                    value={newRoomCapacity}
                    onChange={(e) => setNewRoomCapacity(e.target.value)}
                    className="w-20"
                    min={1}
                  />
                </div>
                <Button onClick={handleAddRoom} size="sm" className="gap-1">
                  <Plus className="h-4 w-4" /> Add Room
                </Button>
              </div>

              <div className="flex gap-2">
                <Button onClick={() => setShowAutoAssignConfirm(true)} disabled={isAssigningDorms} className="gap-2">
                  {isAssigningDorms ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
                  Auto-Assign Rooms
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Summary Stats Bar */}
          {(() => {
            const assignedIds = new Set(dormAssignments.map((a) => a.registrant_id));
            const reservedRoomIds = new Set(dormRooms.filter((r) => r.is_reserved).map((r) => r.id));
            const pastorateAssignmentIds = new Set(
              dormAssignments
                .filter((a) => reservedRoomIds.has(a.room_id))
                .map((a) => a.registrant_id)
            );

            const totalCampers = registrants.length;
            const totalMale = registrants.filter((r) => r.gender === "male" && !pastorateAssignmentIds.has(r.id)).length;
            const totalFemale = registrants.filter((r) => r.gender === "female" && !pastorateAssignmentIds.has(r.id)).length;
            const pastorateCount = pastorateAssignmentIds.size;
            const regularCampers = totalCampers - pastorateCount;
            const totalRooms = dormRooms.length;
            const maleUnassigned = registrants.filter((r) => r.gender === "male" && !assignedIds.has(r.id)).length;
            const femaleUnassigned = registrants.filter((r) => r.gender === "female" && !assignedIds.has(r.id)).length;

            const statCards = [
              { icon: Users, label: "Total Campers", value: totalCampers, color: "text-primary", bg: "bg-primary/10" },
              { icon: Users, label: "Male Campers", value: totalMale, color: "text-blue-600", bg: "bg-blue-500/10" },
              { icon: Users, label: "Female Campers", value: totalFemale, color: "text-pink-600", bg: "bg-pink-500/10" },
              { icon: Users, label: "Regular Campers", value: regularCampers, color: "text-green-600", bg: "bg-green-500/10" },
              { icon: Shield, label: "Pastorate / Reserved", value: pastorateCount, color: "text-purple-600", bg: "bg-purple-500/10" },
              { icon: DoorOpen, label: "Total Rooms", value: totalRooms, color: "text-blue-600", bg: "bg-blue-500/10" },
              { icon: UserMinus, label: "Male Unassigned", value: maleUnassigned, color: "text-red-500", bg: "bg-red-500/10" },
              { icon: UserMinus, label: "Female Unassigned", value: femaleUnassigned, color: "text-orange-500", bg: "bg-orange-500/10" },
            ];

            return (
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 sm:gap-3">
                {statCards.map((s) => (
                  <div key={s.label} className={`rounded-xl border p-2 sm:p-4 ${s.bg} flex flex-col items-center gap-1`}>
                    <s.icon className={`h-4 w-4 sm:h-5 sm:w-5 ${s.color}`} />
                    <span className="text-xl sm:text-2xl font-bold">{s.value}</span>
                    <span className="text-xs text-muted-foreground text-center">{s.label}</span>
                  </div>
                ))}
              </div>
            );
          })()}

          {/* Unassigned Campers Section */}
          {(() => {
            const assignedIds = new Set(dormAssignments.map((a) => a.registrant_id));
            const unassignedMale = registrants.filter((r) => r.gender === "male" && !assignedIds.has(r.id));
            const unassignedFemale = registrants.filter((r) => r.gender === "female" && !assignedIds.has(r.id));
            const totalUnassigned = unassignedMale.length + unassignedFemale.length;
            if (totalUnassigned === 0) return null;

            return (
              <Collapsible open={unassignedOpen} onOpenChange={setUnassignedOpen}>
                <Card className="border-amber-500/30 bg-amber-500/5">
                  <CollapsibleTrigger asChild>
                    <CardHeader className="cursor-pointer hover:bg-muted/30 transition-colors pb-2">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-base flex items-center gap-2">
                          <UserMinus className="h-4 w-4 text-amber-600" />
                          Unassigned Campers
                          <Badge variant="outline" className="border-amber-500/50 text-amber-700">{totalUnassigned}</Badge>
                        </CardTitle>
                        <ChevronDown className={`h-4 w-4 transition-transform ${unassignedOpen ? "rotate-180" : ""}`} />
                      </div>
                    </CardHeader>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <CardContent className="space-y-4">
                      {[{ label: "Male", list: unassignedMale, gender: "male" }, { label: "Female", list: unassignedFemale, gender: "female" }].map(({ label, list, gender }) =>
                        list.length > 0 && (
                          <div key={gender}>
                            <h5 className="text-xs font-semibold text-muted-foreground mb-2">{label} ({list.length})</h5>
                            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-1.5">
                              {list.map((r) => {
                                const availableRooms = dormRooms.filter((rm) => (rm.gender === gender || rm.gender === "family") && dormAssignments.filter((a) => a.room_id === rm.id).length < rm.capacity);
                                return (
                                  <div key={r.id} className="flex items-center gap-2 text-sm p-2 rounded-md bg-background border">
                                    <span className="truncate flex-1">{r.name}</span>
                                    <Select onValueChange={(roomId) => handleManualAssign(r.id, roomId)}>
                                      <SelectTrigger className="w-28 h-7 text-xs"><SelectValue placeholder="Assign…" /></SelectTrigger>
                                      <SelectContent>
                                        {availableRooms.map((rm) => (
                                          <SelectItem key={rm.id} value={rm.id} className="text-xs">
                                            {rm.name} {rm.is_reserved && rm.label ? `(${rm.label})` : ""} ({dormAssignments.filter((a) => a.room_id === rm.id).length}/{rm.capacity})
                                          </SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )
                      )}
                    </CardContent>
                  </CollapsibleContent>
                </Card>
              </Collapsible>
            );
          })()}

          <TooltipProvider delayDuration={200}>
          {(() => {
            const filteredRooms = dormRooms.filter((room) => {
              if (!dormSearch.trim()) return true;
              const q = dormSearch.toLowerCase();
              const roomAssigned = dormAssignments.filter((a) => a.room_id === room.id);
              const occupantNames = roomAssigned.map((a) => {
                const reg = registrants.find((r) => r.id === a.registrant_id);
                return reg ? reg.name.toLowerCase() : "";
              });
              return (
                room.name.toLowerCase().includes(q) ||
                (room.label || "").toLowerCase().includes(q) ||
                occupantNames.some((n) => n.includes(q))
              );
            });
            const regularRooms = filteredRooms.filter((r) => !r.is_reserved);
            const reservedRooms = filteredRooms.filter((r) => r.is_reserved);

            const renderRoomCard = (room: typeof dormRooms[0]) => {
              const assigned = dormAssignments.filter((a) => a.room_id === room.id);
              const assignedIds = new Set(dormAssignments.map((a) => a.registrant_id));
              const unassignedForGender = registrants.filter((r) => (room.gender === "family" || r.gender === room.gender) && !assignedIds.has(r.id));
              const filteredCampers = camperSearch
                ? unassignedForGender.filter((r) => r.name.toLowerCase().includes(camperSearch.toLowerCase()))
                : unassignedForGender;
              const occupancyPercent = room.capacity > 0 ? Math.round((assigned.length / room.capacity) * 100) : 0;
              const isMale = room.gender === "male";
              const isFamily = room.gender === "family";
              const leader = room.leader_id ? registrants.find((r) => r.id === room.leader_id) : null;

              // Sort assigned: leader first
              const sortedAssigned = [...assigned].sort((a, b) => {
                if (a.registrant_id === room.leader_id) return -1;
                if (b.registrant_id === room.leader_id) return 1;
                return 0;
              });

              return (
                <Card key={room.id} className={`overflow-hidden transition-all hover:shadow-md ${room.is_reserved ? "ring-1 ring-amber-500/40" : ""}`}>
                  {/* Gradient Header */}
                  <div className={`h-2 w-full ${
                    isFamily
                      ? "bg-gradient-to-r from-purple-400 to-purple-600"
                      : room.is_reserved
                        ? "bg-gradient-to-r from-amber-400 to-amber-600"
                        : isMale
                          ? "bg-gradient-to-r from-blue-400 to-blue-600"
                          : "bg-gradient-to-r from-pink-400 to-pink-600"
                  }`} />

                  <CardHeader className="pb-2 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className={`h-9 w-9 rounded-lg flex items-center justify-center shrink-0 ${
                          isFamily ? "bg-purple-500/10 text-purple-600" : isMale ? "bg-blue-500/10 text-blue-600" : "bg-pink-500/10 text-pink-600"
                        }`}>
                          <BedDouble className="h-5 w-5" />
                        </div>
                        {editingRoomName === room.id ? (
                          <div className="flex items-center gap-1">
                            <Input
                              value={roomNameValue}
                              onChange={(e) => setRoomNameValue(e.target.value)}
                              className="h-7 text-sm w-32"
                              onKeyDown={(e) => {
                                if (e.key === "Enter") handleSaveRoomName(room.id);
                                if (e.key === "Escape") setEditingRoomName(null);
                              }}
                              autoFocus
                            />
                            <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => handleSaveRoomName(room.id)}>
                              <Check className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        ) : (
                          <button
                            onClick={() => { setEditingRoomName(room.id); setRoomNameValue(room.name); }}
                            className="flex items-center gap-1 group/name min-w-0"
                          >
                            <CardTitle className="text-base truncate">{room.name}</CardTitle>
                            <Pencil className="h-3 w-3 text-muted-foreground opacity-0 group-hover/name:opacity-100 transition-opacity shrink-0" />
                          </button>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {/* Checklist status indicator */}
                        {roomChecklists[room.id] && (
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <div className="flex items-center">
                                <ClipboardCheck className={`h-4 w-4 ${
                                  roomChecklists[room.id].checkIn && roomChecklists[room.id].checkOut
                                    ? "text-green-500"
                                    : "text-amber-500"
                                }`} />
                              </div>
                            </TooltipTrigger>
                            <TooltipContent side="bottom" className="text-xs">
                              {roomChecklists[room.id].checkIn && roomChecklists[room.id].checkOut
                                ? "Check-in & check-out submitted"
                                : roomChecklists[room.id].checkIn
                                  ? "Check-in submitted, check-out pending"
                                  : "Check-out submitted, check-in pending"}
                            </TooltipContent>
                          </Tooltip>
                        )}
                        {room.is_reserved && <Badge className="bg-amber-500/20 text-amber-700 border-amber-500/30 text-[10px]">{room.label || "Reserved"}</Badge>}
                        <Select value={room.gender} onValueChange={(val) => handleChangeRoomGender(room.id, val)}>
                          <SelectTrigger className={`h-6 w-[72px] text-[10px] px-1.5 py-0 border ${
                            isFamily ? "border-purple-500/30 text-purple-700 bg-purple-500/10" : isMale ? "border-blue-500/30 text-blue-700 bg-blue-500/10" : "border-pink-500/30 text-pink-700 bg-pink-500/10"
                          } [&>svg]:h-3 [&>svg]:w-3`}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="male" className="text-xs">Male</SelectItem>
                            <SelectItem value="female" className="text-xs">Female</SelectItem>
                            <SelectItem value="family" className="text-xs">Family</SelectItem>
                          </SelectContent>
                        </Select>
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleDeleteRoom(room.id)}>
                          <Trash2 className="h-3.5 w-3.5 text-destructive" />
                        </Button>
                      </div>
                    </div>

                    {/* Reserve toggle + label */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Switch checked={room.is_reserved} onCheckedChange={() => handleToggleReserved(room)} className="scale-75" />
                        <span className="text-[11px] text-muted-foreground">Reserve</span>
                      </div>
                      {room.is_reserved && (
                        editingRoomLabel === room.id ? (
                          <div>
                            <div className="flex items-center gap-1">
                              <Input
                                value={roomLabelValue}
                                onChange={(e) => setRoomLabelValue(e.target.value)}
                                placeholder="Label…"
                                className="h-6 text-xs w-28"
                                onKeyDown={(e) => e.key === "Enter" && handleSaveLabel(room.id)}
                                autoFocus
                              />
                              <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => handleSaveLabel(room.id)}>
                                <Check className="h-3 w-3" />
                              </Button>
                            </div>
                            <div className="flex gap-1 flex-wrap mt-1">
                              {["Pastorate", "Guest Suite", "Family Room"].map((preset) => (
                                <button
                                  key={preset}
                                  type="button"
                                  onClick={() => { setRoomLabelValue(preset); }}
                                  className={`text-[10px] px-1.5 py-0.5 rounded border transition-colors ${
                                    roomLabelValue === preset
                                      ? "bg-amber-500/20 border-amber-500/50 text-amber-800"
                                      : "bg-muted/50 border-border text-muted-foreground hover:bg-muted"
                                  }`}
                                >
                                  {preset}
                                </button>
                              ))}
                            </div>
                          </div>
                        ) : (
                          <button
                            onClick={() => { setEditingRoomLabel(room.id); setRoomLabelValue(room.label || ""); }}
                            className="text-xs text-amber-700 hover:underline"
                          >
                            {room.label || "Add label…"}
                          </button>
                        )
                      )}
                    </div>

                    {/* Notes for reserved rooms */}
                    {room.is_reserved && (
                      editingRoomNotes === room.id ? (
                        <div className="space-y-1">
                          <textarea
                            value={roomNotesValue}
                            onChange={(e) => setRoomNotesValue(e.target.value)}
                            placeholder="Add notes about this reservation..."
                            className="w-full text-xs rounded-md border border-input bg-background px-2 py-1.5 min-h-[48px] resize-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                            onBlur={() => handleSaveNotes(room.id)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSaveNotes(room.id); }
                              if (e.key === "Escape") { setEditingRoomNotes(null); setRoomNotesValue(""); }
                            }}
                            autoFocus
                          />
                          <p className="text-[10px] text-muted-foreground">Shift+Enter for newline · Esc to cancel</p>
                        </div>
                      ) : (
                        <button
                          onClick={() => { setEditingRoomNotes(room.id); setRoomNotesValue(room.notes || ""); }}
                          className="text-xs text-muted-foreground hover:text-foreground w-full text-left"
                        >
                          {room.notes ? (
                            <p className="whitespace-pre-wrap line-clamp-3 bg-muted/40 rounded px-2 py-1 border border-border/50">{room.notes}</p>
                          ) : (
                            <span className="italic opacity-60">Add notes…</span>
                          )}
                        </button>
                      )
                    )}

                    {/* Occupancy bar */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">{assigned.length} / {room.capacity} occupants</span>
                        <span className={`font-medium ${
                          occupancyPercent >= 100 ? "text-red-500" : occupancyPercent >= 75 ? "text-amber-500" : "text-green-500"
                        }`}>{occupancyPercent}%</span>
                      </div>
                      <Progress
                        value={occupancyPercent}
                        className={`h-2 ${
                          occupancyPercent >= 100 ? "[&>div]:bg-red-500" : occupancyPercent >= 75 ? "[&>div]:bg-amber-500" : "[&>div]:bg-green-500"
                        }`}
                      />
                    </div>

                    {/* Leader info */}
                    {leader && (
                      <div className="flex items-center gap-2 p-2 rounded-lg bg-amber-500/10 border border-amber-500/20">
                        <Crown className="h-4 w-4 text-amber-600 shrink-0" />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold truncate">{leader.name}</p>
                          <p className="text-[10px] text-muted-foreground">Room Leader · Keys & room condition</p>
                        </div>
                      </div>
                    )}

                    {/* Occupant avatar row */}
                    {assigned.length > 0 && (
                      <div className="flex items-center gap-1 flex-wrap">
                        {sortedAssigned.map((a) => {
                          const reg = registrants.find((r) => r.id === a.registrant_id);
                          const initial = reg?.name?.charAt(0)?.toUpperCase() || "?";
                          const isLeader = a.registrant_id === room.leader_id;
                          return (
                            <Tooltip key={a.id}>
                              <TooltipTrigger asChild>
                                <div className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-medium cursor-default transition-all ${
                                  isLeader
                                    ? "bg-amber-500 text-white ring-2 ring-amber-300"
                                    : isMale
                                      ? "bg-blue-500/15 text-blue-700"
                                      : "bg-pink-500/15 text-pink-700"
                                }`}>
                                  {isLeader ? <Crown className="h-3.5 w-3.5" /> : initial}
                                </div>
                              </TooltipTrigger>
                              <TooltipContent side="bottom" className="text-xs">
                                <p className="font-medium">{reg?.name || "Unknown"}</p>
                                <p className="text-muted-foreground">{reg?.campus_slug || "—"}</p>
                                {isLeader && <p className="text-amber-600 font-medium">👑 Room Leader</p>}
                              </TooltipContent>
                            </Tooltip>
                          );
                        })}
                      </div>
                    )}
                  </CardHeader>

                  <CardContent className="space-y-2">
                    {assigned.length > 0 ? (
                      <div className="space-y-1">
                        {sortedAssigned.map((a) => {
                          const isLeader = a.registrant_id === room.leader_id;
                          return (
                            <div key={a.id} className={`flex items-center justify-between text-sm p-1.5 rounded group transition-colors ${
                              isLeader ? "bg-amber-500/10 border border-amber-500/20" : "bg-muted/50"
                            }`}>
                              <div className="min-w-0 flex items-center gap-1.5">
                                {isLeader && <Crown className="h-3.5 w-3.5 text-amber-600 shrink-0" />}
                                <div className="min-w-0">
                                  <span className="truncate block text-sm">{getName(a.registrant_id)}</span>
                                  <span className="text-[10px] text-muted-foreground">{getCampus(a.registrant_id)}</span>
                                </div>
                              </div>
                              <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Button
                                      variant="ghost" size="icon" className={`h-6 w-6 ${isLeader ? "text-amber-600" : ""}`}
                                      onClick={() => handleSetRoomLeader(room.id, a.registrant_id)}
                                      title={isLeader ? "Remove as leader" : "Set as room leader"}
                                    >
                                      <Crown className="h-3 w-3" />
                                    </Button>
                                  </TooltipTrigger>
                                  <TooltipContent side="top" className="text-xs">
                                    {isLeader ? "Remove as leader" : "Set as room leader"}
                                  </TooltipContent>
                                </Tooltip>
                                <Button
                                  variant="ghost" size="icon" className="h-6 w-6"
                                  onClick={() => setMovingCamper({ assignmentId: a.id, registrantId: a.registrant_id, fromRoomId: room.id })}
                                  title="Move to another room"
                                >
                                  <ArrowRightLeft className="h-3 w-3" />
                                </Button>
                                <Button
                                  variant="ghost" size="icon" className="h-6 w-6"
                                  onClick={() => handleUnassign(a.id, a.registrant_id, room.id)}
                                  title="Unassign"
                                >
                                  <X className="h-3 w-3 text-destructive" />
                                </Button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground text-center py-3">No occupants yet.</p>
                    )}

                    {/* Add camper button / search */}
                    {assigned.length < room.capacity && (
                      addingCamperToRoom === room.id ? (
                        <div className="space-y-1.5 pt-1">
                          <div className="flex items-center gap-1">
                            <Search className="h-3 w-3 text-muted-foreground" />
                            <Input
                              value={camperSearch}
                              onChange={(e) => setCamperSearch(e.target.value)}
                              placeholder="Search camper…"
                              className="h-7 text-xs"
                              autoFocus
                            />
                            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => { setAddingCamperToRoom(null); setCamperSearch(""); }}>
                              <X className="h-3 w-3" />
                            </Button>
                          </div>
                          <div className="max-h-32 overflow-y-auto space-y-0.5">
                            {filteredCampers.slice(0, 10).map((r) => (
                              <button
                                key={r.id}
                                className="w-full text-left text-xs p-1.5 rounded hover:bg-primary/10 transition-colors"
                                onClick={() => handleManualAssign(r.id, room.id)}
                              >
                                {r.name} <span className="text-muted-foreground">· {r.campus_slug || "—"}</span>
                              </button>
                            ))}
                            {filteredCampers.length === 0 && <p className="text-xs text-muted-foreground p-1">No unassigned campers.</p>}
                          </div>
                        </div>
                      ) : (
                        <Button
                          variant="outline" size="sm" className="w-full gap-1 text-xs h-7 mt-1"
                          onClick={() => { setAddingCamperToRoom(room.id); setCamperSearch(""); }}
                        >
                          <Plus className="h-3 w-3" /> Add Camper
                        </Button>
                      )
                    )}
                  </CardContent>
                </Card>
              );
            };

            return (
              <>
                {regularRooms.length > 0 && (
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {regularRooms.map((room) => renderRoomCard(room))}
                  </div>
                )}

                {reservedRooms.length > 0 && (
                  <>
                    <div className="flex items-center gap-3 mt-8 mb-4">
                      <div className="h-px flex-1 bg-amber-500/30" />
                      <span className="text-sm font-semibold text-amber-600 dark:text-amber-400 uppercase tracking-wider">
                        Reserved / Pastorate Rooms
                      </span>
                      <div className="h-px flex-1 bg-amber-500/30" />
                    </div>
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {reservedRooms.map((room) => renderRoomCard(room))}
                    </div>
                  </>
                )}

                {filteredRooms.length === 0 && (
                  <Card className="col-span-full">
                    <CardContent className="py-8 text-center text-muted-foreground">
                      No rooms configured yet. Add rooms above.
                    </CardContent>
                  </Card>
                )}
              </>
            );
          })()}
          </TooltipProvider>

          {/* Move camper dialog */}
          <AlertDialog open={!!movingCamper} onOpenChange={(open) => !open && setMovingCamper(null)}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Move Camper</AlertDialogTitle>
                <AlertDialogDescription>
                  Move <span className="font-semibold">{movingCamper ? getName(movingCamper.registrantId) : ""}</span> to a different room:
                </AlertDialogDescription>
              </AlertDialogHeader>
              <div className="grid grid-cols-2 gap-2 py-2 max-h-60 overflow-y-auto">
                {movingCamper && dormRooms
                  .filter((rm) => {
                    const reg = registrants.find((r) => r.id === movingCamper.registrantId);
                    const fromRoom = dormRooms.find((r) => r.id === movingCamper.fromRoomId);
                    const genderMatch = rm.gender === "family" || rm.gender === reg?.gender || (fromRoom?.gender === "family" && rm.gender === reg?.gender);
                    return rm.id !== movingCamper.fromRoomId && genderMatch &&
                      dormAssignments.filter((a) => a.room_id === rm.id).length < rm.capacity;
                  })
                  .map((rm) => (
                    <Button
                      key={rm.id}
                      variant="outline"
                      size="sm"
                      className="justify-start text-xs h-auto py-2"
                      onClick={() => handleMoveCamper(rm.id)}
                    >
                      <div>
                        <div className="font-medium">{rm.name}</div>
                        <div className="text-muted-foreground">
                          {dormAssignments.filter((a) => a.room_id === rm.id).length}/{rm.capacity}
                          {rm.is_reserved && rm.label ? ` · ${rm.label}` : ""}
                        </div>
                      </div>
                    </Button>
                  ))}
              </div>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </TabsContent>

      {/* ACTIVITY TEAMS */}
      <TabsContent value="teams">
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between flex-wrap gap-3">
                <CardTitle>Activity Teams ({activityTeams.length})</CardTitle>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="gap-2" onClick={() => {
                    const printWindow = window.open('', '_blank');
                    if (!printWindow) return;
                    const pastorateIds = new Set(
                      dormAssignments
                        .filter((a) => dormRooms.find((r) => r.id === a.room_id)?.is_reserved)
                        .map((a) => a.registrant_id)
                    );
                    const teamsHtml = activityTeams.map((team) => {
                      const assigned = activityAssignments.filter((a) => a.team_id === team.id);
                      const males = assigned.filter((a) => registrants.find((r) => r.id === a.registrant_id)?.gender === "male").length;
                      const females = assigned.length - males;
                      const rows = assigned.map((a, i) => {
                        const reg = registrants.find((r) => r.id === a.registrant_id);
                        const isPastor = reg ? pastorateIds.has(reg.id) : false;
                        const rowBg = isPastor ? 'background:#fef3c7;' : '';
                        const nameBold = isPastor ? 'font-weight:700;' : '';
                        const roleCell = isPastor ? '<span style="font-weight:700;">👑 Pastor</span>' : '';
                        return `<tr style="${rowBg}"><td style="padding:6px 10px;border:1px solid #ddd;text-align:center;">${i + 1}</td><td style="padding:6px 10px;border:1px solid #ddd;${nameBold}">${reg?.name || "Unknown"}</td><td style="padding:6px 10px;border:1px solid #ddd;">${reg?.gender === "male" ? "M" : "F"}</td><td style="padding:6px 10px;border:1px solid #ddd;">${reg?.campus_slug ? reg.campus_slug.replace(/-/g, " ").replace(/\b\w/g, (c: string) => c.toUpperCase()) : "—"}</td><td style="padding:6px 10px;border:1px solid #ddd;">${roleCell}</td></tr>`;
                      }).join("");
                      return `<div style="page-break-inside:avoid;margin-bottom:24px;"><h2 style="margin:0 0 8px;font-size:16px;background:#f5f5f5;padding:8px 12px;border-radius:6px;">${team.name} <span style="font-weight:normal;color:#666;">(${assigned.length} members — ${males}M / ${females}F)</span></h2><table style="width:100%;border-collapse:collapse;font-size:13px;"><thead><tr style="background:#f9f9f9;"><th style="padding:6px 10px;border:1px solid #ddd;width:40px;">#</th><th style="padding:6px 10px;border:1px solid #ddd;text-align:left;">Name</th><th style="padding:6px 10px;border:1px solid #ddd;width:40px;">G</th><th style="padding:6px 10px;border:1px solid #ddd;width:120px;">Campus</th><th style="padding:6px 10px;border:1px solid #ddd;width:90px;">Role</th></tr></thead><tbody>${rows}</tbody></table></div>`;
                    }).join("");
                    printWindow.document.write(`<!DOCTYPE html><html><head><title>Activity Teams Roster</title><style>@media print{body{margin:0;padding:16px;}}</style></head><body style="font-family:system-ui,-apple-system,sans-serif;padding:24px;max-width:800px;margin:0 auto;"><h1 style="text-align:center;font-size:20px;margin-bottom:4px;">ADVANCE Camp Meeting 2026</h1><p style="text-align:center;color:#666;margin:0 0 20px;">Activity Teams Roster</p>${teamsHtml}</body></html>`);
                    printWindow.document.close();
                    printWindow.print();
                  }}>
                    <Printer className="h-4 w-4" /> Print
                  </Button>
                  <Button onClick={autoAssignTeams} disabled={isAssigningTeams} className="gap-2">
                    {isAssigningTeams ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
                    Auto-Assign Teams
                  </Button>
                </div>
              </div>
            </CardHeader>
          </Card>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {activityTeams.map((team) => {
              const assigned = activityAssignments.filter((a) => a.team_id === team.id);
              const males = assigned.filter((a) => registrants.find((r) => r.id === a.registrant_id)?.gender === "male").length;
              const females = assigned.length - males;
              return (
                <Card key={team.id}>
                  <CardHeader className="pb-2">
                    {editingTeamId === team.id ? (
                      <div className="flex items-center gap-2">
                        <Input
                          value={editingTeamName}
                          onChange={(e) => setEditingTeamName(e.target.value)}
                          className="h-8 text-sm"
                          onKeyDown={(e) => e.key === "Enter" && handleRenameTeam(team.id)}
                          autoFocus
                        />
                        <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => handleRenameTeam(team.id)}>
                          <Check className="h-4 w-4" />
                        </Button>
                        <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => setEditingTeamId(null)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-base">{team.name}</CardTitle>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-7 w-7"
                          onClick={() => { setEditingTeamId(team.id); setEditingTeamName(team.name); }}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    )}
                    <div className="flex gap-2 text-xs text-muted-foreground">
                      <span>{assigned.length} members</span>
                      <span>·</span>
                      <span>{males}M / {females}F</span>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {assigned.length > 0 ? (
                      <div className="space-y-1 max-h-48 overflow-y-auto">
                        {assigned.map((a) => (
                          <div key={a.id} className="flex items-center justify-between text-sm p-1.5 rounded bg-muted/50">
                            <span>{getName(a.registrant_id)}</span>
                            <span className="text-xs text-muted-foreground">{getCampus(a.registrant_id)}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">No members yet.</p>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </TabsContent>

      {/* INDUSTRY GROUPS */}
      <TabsContent value="industry">
        {(() => {
          const INDUSTRY_OPTIONS = [
            "Technology", "Finance & Banking", "Education", "Healthcare",
            "Creative Arts & Media", "Law", "Engineering", "Agriculture",
            "Ministry & Non-Profit", "Real Estate", "Consulting", "Medical Practitioner",
          ];
          const needsIndustry = registrants.filter(
            (r) => !r.industry || r.industry === "Other" || r.industry.trim() === ""
          );
          const handleQuickIndustryUpdate = async (regId: string, newIndustry: string) => {
            await supabase.from("camp_registrants" as any).update({ industry: newIndustry }).eq("id", regId);
            fetchAll();
            toast({ title: "Industry updated ✅" });
          };
          return (
            <>
              {needsIndustry.length > 0 && (
                <Card className="mb-4 border-amber-300 bg-amber-50 dark:bg-amber-950/20 dark:border-amber-700">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base flex items-center gap-2">
                      ⚠️ Needs Industry Assigned
                      <Badge variant="destructive">{needsIndustry.length}</Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {needsIndustry.map((r) => (
                        <div key={r.id} className="flex items-center gap-3 p-2 rounded bg-background border">
                          <div className="flex-1 min-w-0">
                            <span className="font-medium text-sm truncate block">{r.name}</span>
                            <span className="text-xs text-muted-foreground">{r.campus_slug || "—"}</span>
                          </div>
                          <Select onValueChange={(val) => handleQuickIndustryUpdate(r.id, val)}>
                            <SelectTrigger className="w-44 h-8 text-xs">
                              <SelectValue placeholder="Assign industry..." />
                            </SelectTrigger>
                            <SelectContent>
                              {INDUSTRY_OPTIONS.map((ind) => (
                                <SelectItem key={ind} value={ind}>{ind}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Industry / Niche Groups</CardTitle>
                  <Button size="sm" className="gap-1.5" onClick={() => {
                    const printWindow = window.open('', '_blank');
                    if (!printWindow) return;
                    const groupRows = uniqueIndustries.sort().map((ind) => {
                      const members = registrants.filter((r) => r.industry === ind);
                      const memberRows = members.map((m, idx) =>
                        `<tr>
                          <td style="padding:3px 8px;border:1px solid #ddd;">${idx + 1}</td>
                          <td style="padding:3px 8px;border:1px solid #ddd;font-weight:600;">${m.name}</td>
                          <td style="padding:3px 8px;border:1px solid #ddd;">${m.campus_slug || '—'}</td>
                          <td style="padding:3px 8px;border:1px solid #ddd;">${m.phone || '—'}</td>
                          <td style="padding:3px 8px;border:1px solid #ddd;">${m.email}</td>
                        </tr>`
                      ).join('');
                      return `<div style="margin-bottom:16px;page-break-inside:avoid;">
                        <div style="background:#f3f4f6;padding:4px 8px;border:1px solid #ccc;border-bottom:none;display:flex;justify-content:space-between;">
                          <span style="font-weight:700;font-size:13px;">💼 ${ind}</span>
                          <span style="font-size:11px;color:#666;">${members.length} members</span>
                        </div>
                        <table style="width:100%;border-collapse:collapse;font-size:12px;">
                          <thead><tr style="background:#f9fafb;">
                            <th style="text-align:left;padding:3px 8px;border:1px solid #ccc;width:5%;">#</th>
                            <th style="text-align:left;padding:3px 8px;border:1px solid #ccc;width:30%;">Name</th>
                            <th style="text-align:left;padding:3px 8px;border:1px solid #ccc;width:18%;">Campus</th>
                            <th style="text-align:left;padding:3px 8px;border:1px solid #ccc;width:18%;">Phone</th>
                            <th style="text-align:left;padding:3px 8px;border:1px solid #ccc;width:29%;">Email</th>
                          </tr></thead>
                          <tbody>${memberRows}</tbody>
                        </table>
                      </div>`;
                    }).join('');
                    const totalAssigned = registrants.filter(r => r.industry && r.industry !== 'Other' && r.industry.trim() !== '').length;
                    const htmlContent = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Industry Groups Roster</title>
                      <style>body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;margin:20px;color:#111}@media print{body{margin:0}}@page{margin:15mm}</style>
                    </head><body>
                      <div style="text-align:center;margin-bottom:16px;">
                        <h1 style="font-size:20px;margin:0;">Camp Meeting — Industry & Niche Groups</h1>
                        <p style="font-size:13px;color:#666;margin:4px 0;">Printed ${new Date().toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"})}</p>
                      </div>
                      <div style="font-size:13px;color:#666;margin-bottom:16px;">
                        Total industries: ${uniqueIndustries.length} &nbsp;|&nbsp; Assigned: ${totalAssigned} &nbsp;|&nbsp; Total registrants: ${registrants.length}
                      </div>
                      ${groupRows}
                    </body></html>`;
                    printWindow.document.write(htmlContent);
                    printWindow.document.close();
                    printWindow.focus();
                    printWindow.print();
                  }}>
                    <Printer className="h-4 w-4" /> Print
                  </Button>
                </CardHeader>
                <CardContent>
                  {uniqueIndustries.length > 0 ? (
                    <div className="space-y-4">
                      {uniqueIndustries.sort().map((ind) => {
                        const members = registrants.filter((r) => r.industry === ind);
                        return (
                          <div key={ind}>
                            <div className="flex items-center gap-2 mb-2">
                              <Briefcase className="h-4 w-4 text-primary" />
                              <h4 className="font-semibold">{ind}</h4>
                              <Badge variant="outline">{members.length}</Badge>
                            </div>
                            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-1 ml-6">
                              {members.map((m) => (
                                <div key={m.id} className="text-sm p-1.5 rounded bg-muted/50 flex items-center justify-between">
                                  <span>{m.name}</span>
                                  <span className="text-xs text-muted-foreground">{m.campus_slug || "—"}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-center text-muted-foreground py-8">No registrants with industry data yet.</p>
                  )}
                </CardContent>
              </Card>
            </>
          );
        })()}
      </TabsContent>

      {/* CHECK-IN / CHECK-OUT */}
      <TabsContent value="checkin">
        {(() => {
          const reservedRoomIds = new Set(dormRooms.filter((r) => r.is_reserved).map((r) => r.id));
          const pastorateIds = new Set(
            dormAssignments.filter((a) => reservedRoomIds.has(a.room_id)).map((a) => a.registrant_id)
          );
          const regularCampers = registrants.filter((r) => !pastorateIds.has(r.id));
          const pastorateCampers = registrants.filter((r) => pastorateIds.has(r.id));

          const checkinMap = new Map(checkins.map((c) => [c.registrant_id, c]));

          const getStatus = (id: string) => {
            const c = checkinMap.get(id);
            if (!c) return "not_arrived";
            if (c.checked_out_at) return "checked_out";
            return "checked_in";
          };

          const notArrivedCount = regularCampers.filter((r) => getStatus(r.id) === "not_arrived").length;
          const checkedInCount = regularCampers.filter((r) => getStatus(r.id) === "checked_in").length;
          const checkedOutCount = regularCampers.filter((r) => getStatus(r.id) === "checked_out").length;

          const pastNotArrived = pastorateCampers.filter((r) => getStatus(r.id) === "not_arrived").length;
          const pastCheckedIn = pastorateCampers.filter((r) => getStatus(r.id) === "checked_in").length;
          const pastCheckedOut = pastorateCampers.filter((r) => getStatus(r.id) === "checked_out").length;

          const getRoomName = (regId: string) => {
            const assignment = dormAssignments.find((a) => a.registrant_id === regId);
            if (!assignment) return "Unassigned";
            const room = dormRooms.find((r) => r.id === assignment.room_id);
            return room?.name || "Unknown";
          };

          const filterCamperList = (campers: typeof registrants) => campers.filter((r) => {
            if (checkinFilter !== "all" && getStatus(r.id) !== checkinFilter) return false;
            if (checkinSearch.trim()) {
              const q = checkinSearch.toLowerCase();
              if (!r.name.toLowerCase().includes(q) && !r.email.toLowerCase().includes(q)) return false;
            }
            return true;
          });

          const filteredRegular = filterCamperList(regularCampers);
          const filteredPastorate = filterCamperList(pastorateCampers);

          const handleCheckIn = async (registrantId: string) => {
            const { error } = await supabase.from("camp_checkins" as any).insert({
              registrant_id: registrantId,
              checked_in_by: user?.id || null,
            } as any);
            if (error) {
              toast({ title: "Error checking in", description: error.message, variant: "destructive" });
            } else {
              toast({ title: "Checked in! ✅" });
              fetchAll();
            }
          };

          const handleCheckOut = async (registrantId: string) => {
            const { error } = await supabase
              .from("camp_checkins" as any)
              .update({ checked_out_at: new Date().toISOString() } as any)
              .eq("registrant_id", registrantId);
            if (error) {
              toast({ title: "Error checking out", description: error.message, variant: "destructive" });
            } else {
              toast({ title: "Checked out! 👋" });
              fetchAll();
            }
          };

          const handleUndoCheckIn = async (registrantId: string) => {
            const { error } = await supabase
              .from("camp_checkins" as any)
              .delete()
              .eq("registrant_id", registrantId);
            if (error) {
              toast({ title: "Error undoing", description: error.message, variant: "destructive" });
            } else {
              toast({ title: "Check-in undone" });
              fetchAll();
            }
          };

          const handleBulkCheckIn = async () => {
            const notArrived = regularCampers.filter((r) => getStatus(r.id) === "not_arrived");
            if (notArrived.length === 0) {
              toast({ title: "All campers already checked in!" });
              return;
            }
            setIsBulkCheckingIn(true);
            try {
              const rows = notArrived.map((r) => ({
                registrant_id: r.id,
                checked_in_by: user?.id || null,
              }));
              const { error } = await supabase.from("camp_checkins" as any).insert(rows as any);
              if (error) throw error;
              toast({ title: `${notArrived.length} campers checked in! ✅` });
              fetchAll();
            } catch (err: any) {
              toast({ title: "Error", description: err.message, variant: "destructive" });
            } finally {
              setIsBulkCheckingIn(false);
            }
          };

          const handleBulkCheckOut = async () => {
            const checkedIn = regularCampers.filter((r) => getStatus(r.id) === "checked_in");
            if (checkedIn.length === 0) {
              toast({ title: "No campers to check out!" });
              return;
            }
            setIsBulkCheckingOut(true);
            try {
              const checkinIds = checkedIn
                .map((r) => checkins.find((c: any) => c.registrant_id === r.id && c.checked_in_at && !c.checked_out_at))
                .filter(Boolean)
                .map((c: any) => c.id);
              
              for (const id of checkinIds) {
                const { error } = await supabase
                  .from("camp_checkins" as any)
                  .update({ checked_out_at: new Date().toISOString() } as any)
                  .eq("id", id);
                if (error) throw error;
              }
              toast({ title: `${checkinIds.length} campers checked out! 👋` });
              fetchAll();
            } catch (err: any) {
              toast({ title: "Error", description: err.message, variant: "destructive" });
            } finally {
              setIsBulkCheckingOut(false);
            }
          };

          const renderMobileCard = (r: Registrant) => {
            const status = getStatus(r.id);
            return (
              <div key={r.id} className="rounded-lg border bg-card p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-sm">{r.name}</span>
                  <Badge variant="outline" className={r.gender === "male" ? "border-blue-300 text-blue-700" : "border-pink-300 text-pink-700"}>
                    {r.gender === "male" ? "M" : "F"}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">{getRoomName(r.id)}</span>
                  {status === "not_arrived" && <Badge variant="destructive" className="text-xs">Not Arrived</Badge>}
                  {status === "checked_in" && <Badge className="bg-green-600 text-white text-xs">Checked In</Badge>}
                  {status === "checked_out" && <Badge variant="secondary" className="text-xs">Checked Out</Badge>}
                </div>
                <div className="flex gap-1.5 pt-1">
                  {status === "not_arrived" && (
                    <Button size="sm" variant="default" className="gap-1 h-7 text-xs flex-1" onClick={() => handleCheckIn(r.id)}>
                      <Check className="h-3 w-3" /> Check In
                    </Button>
                  )}
                  {status === "checked_in" && (
                    <>
                      <Button size="sm" variant="outline" className="gap-1 h-7 text-xs flex-1" onClick={() => handleCheckOut(r.id)}>
                        <DoorOpen className="h-3 w-3" /> Check Out
                      </Button>
                      <Button size="sm" variant="ghost" className="gap-1 h-7 text-xs" onClick={() => handleUndoCheckIn(r.id)}>
                        <X className="h-3 w-3" /> Undo
                      </Button>
                    </>
                  )}
                  {status === "checked_out" && (
                    <Button size="sm" variant="ghost" className="gap-1 h-7 text-xs" onClick={() => handleUndoCheckIn(r.id)}>
                      <X className="h-3 w-3" /> Reset
                    </Button>
                  )}
                </div>
              </div>
            );
          };

          const renderRow = (r: Registrant) => {
            const status = getStatus(r.id);
            return (
              <TableRow key={r.id}>
                <TableCell className="font-medium">{r.name}</TableCell>
                <TableCell>
                  <Badge variant="outline" className={r.gender === "male" ? "border-blue-300 text-blue-700" : "border-pink-300 text-pink-700"}>
                    {r.gender === "male" ? "M" : "F"}
                  </Badge>
                </TableCell>
                <TableCell className="text-sm">{getRoomName(r.id)}</TableCell>
                <TableCell>
                  {status === "not_arrived" && <Badge variant="destructive" className="text-xs">Not Arrived</Badge>}
                  {status === "checked_in" && <Badge className="bg-green-600 text-white text-xs">Checked In</Badge>}
                  {status === "checked_out" && <Badge variant="secondary" className="text-xs">Checked Out</Badge>}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex gap-1 justify-end">
                    {status === "not_arrived" && (
                      <Button size="sm" variant="default" className="gap-1 h-7 text-xs" onClick={() => handleCheckIn(r.id)}>
                        <Check className="h-3 w-3" /> Check In
                      </Button>
                    )}
                    {status === "checked_in" && (
                      <>
                        <Button size="sm" variant="outline" className="gap-1 h-7 text-xs" onClick={() => handleCheckOut(r.id)}>
                          <DoorOpen className="h-3 w-3" /> Check Out
                        </Button>
                        <Button size="sm" variant="ghost" className="gap-1 h-7 text-xs text-muted-foreground" onClick={() => handleUndoCheckIn(r.id)}>
                          <X className="h-3 w-3" /> Undo
                        </Button>
                      </>
                    )}
                    {status === "checked_out" && (
                      <Button size="sm" variant="ghost" className="gap-1 h-7 text-xs text-muted-foreground" onClick={() => handleUndoCheckIn(r.id)}>
                        <X className="h-3 w-3" /> Reset
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            );
          };

          const renderTable = (campers: typeof registrants, emptyMsg: string) => (
            isMobile ? (
              <div className="space-y-2">
                {campers.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">{emptyMsg}</p>
                ) : (
                  campers.map(renderMobileCard)
                )}
              </div>
            ) : (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Gender</TableHead>
                      <TableHead>Room</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {campers.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                          {emptyMsg}
                        </TableCell>
                      </TableRow>
                    ) : (
                      campers.map(renderRow)
                    )}
                  </TableBody>
                </Table>
              </div>
            )
          );

          return (
            <div className="space-y-6">
              {/* Regular Campers Section */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <ClipboardCheck className="h-5 w-5" /> Regular Campers — Check-In / Check-Out
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-2 sm:gap-3">
                    <div className="rounded-xl border p-2 sm:p-4 bg-red-500/10 flex flex-col items-center gap-1">
                      <Users className="h-4 w-4 sm:h-5 sm:w-5 text-red-500" />
                      <span className="text-xl sm:text-2xl font-bold">{notArrivedCount}</span>
                      <span className="text-[10px] sm:text-xs text-muted-foreground">Not Arrived</span>
                    </div>
                    <div className="rounded-xl border p-2 sm:p-4 bg-green-500/10 flex flex-col items-center gap-1">
                      <Check className="h-4 w-4 sm:h-5 sm:w-5 text-green-600" />
                      <span className="text-xl sm:text-2xl font-bold">{checkedInCount}</span>
                      <span className="text-[10px] sm:text-xs text-muted-foreground">Checked In</span>
                    </div>
                    <div className="rounded-xl border p-2 sm:p-4 bg-blue-500/10 flex flex-col items-center gap-1">
                      <DoorOpen className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600" />
                      <span className="text-xl sm:text-2xl font-bold">{checkedOutCount}</span>
                      <span className="text-[10px] sm:text-xs text-muted-foreground">Checked Out</span>
                    </div>
                  </div>

                  {/* Search & Filter */}
                  <div className="flex flex-wrap gap-2">
                    <div className="relative flex-1 min-w-[200px]">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Search camper..."
                        value={checkinSearch}
                        onChange={(e) => setCheckinSearch(e.target.value)}
                        className="pl-9"
                      />
                    </div>
                    <Select value={checkinFilter} onValueChange={setCheckinFilter}>
                      <SelectTrigger className="w-full sm:w-[150px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All</SelectItem>
                        <SelectItem value="not_arrived">Not Arrived</SelectItem>
                        <SelectItem value="checked_in">Checked In</SelectItem>
                        <SelectItem value="checked_out">Checked Out</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-1.5"
                      onClick={handleBulkCheckIn}
                      disabled={isBulkCheckingIn || isBulkCheckingOut || notArrivedCount === 0}
                    >
                      {isBulkCheckingIn ? <Loader2 className="h-4 w-4 animate-spin" /> : <Users className="h-4 w-4" />}
                      Bulk Check-In All ({notArrivedCount})
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      className="gap-1.5"
                      onClick={handleBulkCheckOut}
                      disabled={isBulkCheckingOut || isBulkCheckingIn || checkedInCount === 0}
                    >
                      {isBulkCheckingOut ? <Loader2 className="h-4 w-4 animate-spin" /> : <DoorOpen className="h-4 w-4" />}
                      Bulk Check-Out All ({checkedInCount})
                    </Button>
                  </div>

                  {renderTable(filteredRegular, "No campers found.")}
                </CardContent>
              </Card>

              {/* Pastorate / Reserved Section */}
              {pastorateCampers.length > 0 && (
                <Card className="border-purple-200 dark:border-purple-800">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-purple-700 dark:text-purple-300">
                      <Shield className="h-5 w-5" /> Pastorate / Reserved — Check-In / Check-Out
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Pastorate Stats */}
                    <div className="grid grid-cols-3 gap-2 sm:gap-3">
                      <div className="rounded-xl border p-2 sm:p-3 bg-red-500/10 flex flex-col items-center gap-1">
                        <span className="text-base sm:text-lg font-bold">{pastNotArrived}</span>
                        <span className="text-[10px] sm:text-xs text-muted-foreground">Not Arrived</span>
                      </div>
                      <div className="rounded-xl border p-2 sm:p-3 bg-green-500/10 flex flex-col items-center gap-1">
                        <span className="text-base sm:text-lg font-bold">{pastCheckedIn}</span>
                        <span className="text-[10px] sm:text-xs text-muted-foreground">Checked In</span>
                      </div>
                      <div className="rounded-xl border p-2 sm:p-3 bg-blue-500/10 flex flex-col items-center gap-1">
                        <span className="text-base sm:text-lg font-bold">{pastCheckedOut}</span>
                        <span className="text-[10px] sm:text-xs text-muted-foreground">Checked Out</span>
                      </div>
                    </div>

                    {renderTable(filteredPastorate, "No pastorate members match filters.")}
                  </CardContent>
                </Card>
              )}
            </div>
          );
        })()}
      </TabsContent>

      {/* FEEDBACK */}
      <TabsContent value="feedback">
        {(() => {
          if (feedbackLoading) return <div className="text-center py-12"><Loader2 className="h-8 w-8 animate-spin mx-auto text-muted-foreground" /></div>;
          if (feedbackData.length === 0) return (
            <Card><CardContent className="py-12 text-center text-muted-foreground">No feedback responses yet.</CardContent></Card>
          );

          const avg = (key: string) => {
            const vals = feedbackData.filter((f: any) => f[key] != null).map((f: any) => f[key]);
            return vals.length ? (vals.reduce((a: number, b: number) => a + b, 0) / vals.length).toFixed(1) : "—";
          };

          const attendCounts = { yes: 0, maybe: 0, no: 0 };
          feedbackData.forEach((f: any) => {
            if (f.would_attend_again === "yes") attendCounts.yes++;
            else if (f.would_attend_again === "maybe") attendCounts.maybe++;
            else if (f.would_attend_again === "no") attendCounts.no++;
          });

          const ratingCategories = [
            { key: "overall_rating", label: "Overall" },
            { key: "accommodation_rating", label: "Accommodation" },
            { key: "food_rating", label: "Food" },
            { key: "sessions_rating", label: "Sessions" },
            { key: "activities_rating", label: "Activities" },
          ];

          const handlePrintFeedback = () => {
            const w = window.open("", "_blank");
            if (!w) return;
            w.document.write(`<html><head><title>Camp Feedback Summary</title><style>
              body{font-family:system-ui,sans-serif;padding:24px;font-size:13px}
              h1{font-size:20px;margin-bottom:4px}
              .stats{display:flex;gap:24px;margin:16px 0;flex-wrap:wrap}
              .stat{background:#f9fafb;padding:12px 20px;border-radius:8px;text-align:center}
              .stat .val{font-size:24px;font-weight:700}
              .stat .lbl{font-size:11px;color:#666;margin-top:2px}
              table{width:100%;border-collapse:collapse;margin-top:16px}
              th,td{border:1px solid #ddd;padding:6px 8px;text-align:left}
              th{background:#f3f4f6;font-size:11px;text-transform:uppercase}
              .stars{color:#f59e0b}
              @media print{.no-print{display:none}}
            </style></head><body>`);
            w.document.write(`<h1>Camp Meeting Feedback Summary</h1>`);
            w.document.write(`<p>${feedbackData.length} responses</p>`);
            w.document.write(`<div class="stats">`);
            ratingCategories.forEach(c => {
              w.document.write(`<div class="stat"><div class="val">${avg(c.key)}</div><div class="lbl">${c.label}</div></div>`);
            });
            w.document.write(`<div class="stat"><div class="val">${attendCounts.yes}</div><div class="lbl">Would Attend Again</div></div>`);
            w.document.write(`</div>`);
            w.document.write(`<h2 style="margin-top:24px">Individual Responses</h2>`);
            w.document.write(`<table><thead><tr><th>Name</th><th>Overall</th><th>Accom.</th><th>Food</th><th>Sessions</th><th>Activities</th><th>Attend Again</th><th>Favorite Part</th><th>Improvements</th></tr></thead><tbody>`);
            feedbackData.forEach((f: any) => {
              const reg = registrants.find((r) => r.id === f.registrant_id);
              w.document.write(`<tr>
                <td>${reg?.name || "Unknown"}</td>
                <td>${f.overall_rating || "—"}</td>
                <td>${f.accommodation_rating || "—"}</td>
                <td>${f.food_rating || "—"}</td>
                <td>${f.sessions_rating || "—"}</td>
                <td>${f.activities_rating || "—"}</td>
                <td>${f.would_attend_again || "—"}</td>
                <td>${f.favorite_part || "—"}</td>
                <td>${f.improvements || "—"}</td>
              </tr>`);
            });
            w.document.write(`</tbody></table></body></html>`);
            w.document.close();
            w.print();
          };

          return (
            <div className="space-y-6">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <h3 className="text-lg font-bold flex items-center gap-2">
                  <MessageSquare className="h-5 w-5" /> Feedback Responses ({feedbackData.length})
                </h3>
                <div className="flex gap-2 flex-wrap">
                  <Button variant="outline" size="sm" className="gap-2" onClick={handlePrintFeedback}>
                    <Printer className="h-4 w-4" /> Print Summary
                  </Button>
                </div>
              </div>

              {/* Average Ratings */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {ratingCategories.map(c => (
                  <Card key={c.key}>
                    <CardContent className="py-4 text-center">
                      <div className="flex items-center justify-center gap-1 mb-1">
                        <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                        <span className="text-2xl font-bold">{avg(c.key)}</span>
                      </div>
                      <p className="text-xs text-muted-foreground">{c.label}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Would Attend Again */}
              <Card>
                <CardContent className="py-4">
                  <p className="text-sm font-medium mb-3">Would attend again?</p>
                  <div className="flex gap-4">
                    <div className="flex items-center gap-2">
                      <Badge variant="default" className="bg-green-600">{attendCounts.yes}</Badge>
                      <span className="text-sm">Yes</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">{attendCounts.maybe}</Badge>
                      <span className="text-sm">Maybe</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="destructive">{attendCounts.no}</Badge>
                      <span className="text-sm">No</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Individual Responses */}
              <div className="space-y-3">
                {feedbackData.map((f: any) => {
                  const reg = registrants.find((r) => r.id === f.registrant_id);
                  return (
                    <Card key={f.id}>
                      <CardContent className="py-4 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold">{reg?.name || "Unknown"}</span>
                          <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map(s => (
                              <Star key={s} className={`h-3.5 w-3.5 ${s <= f.overall_rating ? "fill-amber-400 text-amber-400" : "text-muted-foreground/20"}`} />
                            ))}
                          </div>
                        </div>
                        {f.would_attend_again && (
                          <p className="text-xs text-muted-foreground">
                            Would attend again: <span className="font-medium capitalize">{f.would_attend_again}</span>
                          </p>
                        )}
                        {f.favorite_part && (
                          <p className="text-sm"><span className="font-medium">Favorite:</span> {f.favorite_part}</p>
                        )}
                        {f.improvements && (
                          <p className="text-sm"><span className="font-medium">Improvements:</span> {f.improvements}</p>
                        )}
                        {f.additional_comments && (
                          <p className="text-sm"><span className="font-medium">Comments:</span> {f.additional_comments}</p>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          );
        })()}
      </TabsContent>

    </Tabs>

      {/* Confirmation dialog for removing active coordinator */}
      <AlertDialog open={!!deletingCoord} onOpenChange={(open) => !open && setDeletingCoord(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Coordinator</AlertDialogTitle>
            <AlertDialogDescription>
              Remove <span className="font-semibold">{deletingCoord?.name}</span>? This will revoke their Camp Dashboard access.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => { if (deletingCoord) { handleRemoveCoordinator(deletingCoord.id); setDeletingCoord(null); } }}
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Confirmation dialog for cancelling pending invitation */}
      <AlertDialog open={!!deletingPending} onOpenChange={(open) => !open && setDeletingPending(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel Invitation</AlertDialogTitle>
            <AlertDialogDescription>
              Cancel the pending invitation for <span className="font-semibold">{deletingPending?.email}</span>? This will remove the pending invitation.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => { if (deletingPending) { handleCancelPending(deletingPending.id); setDeletingPending(null); } }}
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Confirmation dialog for auto-assign */}
      <AlertDialog open={showAutoAssignConfirm} onOpenChange={setShowAutoAssignConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Auto-Assign Rooms</AlertDialogTitle>
            <AlertDialogDescription>
              This will reassign all campers in <span className="font-semibold">non-reserved rooms</span>. 
              Campers manually placed in reserved rooms will be preserved and untouched. Continue?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => { setShowAutoAssignConfirm(false); autoAssignDorms(); }}>
              Continue
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <PrintableRoomRoster
        open={rosterOpen}
        onOpenChange={setRosterOpen}
        dormRooms={dormRooms}
        dormAssignments={dormAssignments}
        registrants={registrants}
      />

      {/* Delete Registrant Confirmation */}
      <AlertDialog open={!!deletingRegistrant} onOpenChange={(open) => !open && setDeletingRegistrant(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Registrant</AlertDialogTitle>
            <AlertDialogDescription>
              Delete <span className="font-semibold">{deletingRegistrant?.name}</span>? This will remove them from their assigned room and activity team. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeletingReg}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={isDeletingReg}
              onClick={() => { if (deletingRegistrant) handleDeleteRegistrant(deletingRegistrant.id); }}
            >
              {isDeletingReg ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Edit Registrant Dialog */}
      <Dialog open={!!editingRegistrant} onOpenChange={(open) => !open && setEditingRegistrant(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Registrant</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label htmlFor="edit-name">Name</Label>
              <Input id="edit-name" value={editForm.name} onChange={(e) => setEditForm((p) => ({ ...p, name: e.target.value }))} />
            </div>
            <div>
              <Label htmlFor="edit-email">Email</Label>
              <Input id="edit-email" type="email" value={editForm.email} onChange={(e) => setEditForm((p) => ({ ...p, email: e.target.value }))} />
            </div>
            <div>
              <Label htmlFor="edit-phone">Phone</Label>
              <Input id="edit-phone" value={editForm.phone} onChange={(e) => setEditForm((p) => ({ ...p, phone: e.target.value }))} />
            </div>
            <div>
              <Label>Gender</Label>
              <Select value={editForm.gender} onValueChange={(v) => setEditForm((p) => ({ ...p, gender: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Campus</Label>
              <Select value={editForm.campus_slug || "none"} onValueChange={(v) => setEditForm((p) => ({ ...p, campus_slug: v === "none" ? "" : v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">— None —</SelectItem>
                  {uniqueCampuses.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="edit-industry">Industry</Label>
              <Input id="edit-industry" value={editForm.industry} onChange={(e) => setEditForm((p) => ({ ...p, industry: e.target.value }))} />
            </div>
            <div>
              <Label htmlFor="edit-expectations">Expectations</Label>
              <Textarea id="edit-expectations" value={editForm.expectations} onChange={(e) => setEditForm((p) => ({ ...p, expectations: e.target.value }))} rows={3} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingRegistrant(null)}>Cancel</Button>
            <Button onClick={handleSaveEdit} disabled={isSavingEdit || !editForm.name.trim() || !editForm.email.trim()}>
              {isSavingEdit ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
