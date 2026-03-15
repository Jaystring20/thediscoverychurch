import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Plus, Pencil, Trash2, ExternalLink, MessageCircle } from "lucide-react";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const CATEGORIES = [
  { value: "business", label: "Business & Entrepreneurs" },
  { value: "corporate", label: "Corporate Professionals" },
  { value: "education", label: "Education" },
  { value: "family", label: "Family, Health & Lifestyle" },
  { value: "governance", label: "Governance, Politics & Nation Building" },
  { value: "tech", label: "Tech & Creatives" },
  { value: "diaspora", label: "The Diaspora" },
  { value: "general", label: "General" },
];

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

interface Community {
  id: string;
  name: string;
  description: string | null;
  category: string | null;
  branch_id: string;
  meeting_day: string | null;
  meeting_time: string | null;
  location: string | null;
  max_members: number | null;
  whatsapp_link: string | null;
  image_url: string | null;
  is_active: boolean | null;
  branches?: { name: string } | null;
}

interface Branch {
  id: string;
  name: string;
}

interface WhatsAppGroup {
  id: string;
  community_id: string;
  name: string;
  whatsapp_link: string;
  sort_order: number;
}

const emptyForm = {
  name: "",
  description: "",
  category: "general",
  branch_id: "",
  meeting_day: "",
  meeting_time: "",
  location: "",
  max_members: 1024,
  whatsapp_link: "",
  image_url: "",
  is_active: true,
};

export function CommunitiesManagement() {
  const { toast } = useToast();
  const [communities, setCommunities] = useState<Community[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  // WhatsApp Groups state
  const [groupsDialogOpen, setGroupsDialogOpen] = useState(false);
  const [groupsCommunity, setGroupsCommunity] = useState<Community | null>(null);
  const [groups, setGroups] = useState<WhatsAppGroup[]>([]);
  const [groupForm, setGroupForm] = useState({ name: "", whatsapp_link: "" });
  const [editingGroupId, setEditingGroupId] = useState<string | null>(null);
  const [groupsLoading, setGroupsLoading] = useState(false);

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    const [commRes, branchRes] = await Promise.all([
      supabase.from("missional_communities").select("*, branches(name)").order("name"),
      supabase.from("branches").select("id, name").order("name"),
    ]);
    if (commRes.data) setCommunities(commRes.data as any);
    if (branchRes.data) setBranches(branchRes.data);
    setLoading(false);
  };

  const openCreate = () => {
    setEditId(null);
    setForm(emptyForm);
    setDialogOpen(true);
  };

  const openEdit = (c: Community) => {
    setEditId(c.id);
    setForm({
      name: c.name,
      description: c.description || "",
      category: c.category || "general",
      branch_id: c.branch_id,
      meeting_day: c.meeting_day || "",
      meeting_time: c.meeting_time || "",
      location: c.location || "",
      max_members: c.max_members || 1024,
      whatsapp_link: c.whatsapp_link || "",
      image_url: c.image_url || "",
      is_active: c.is_active !== false,
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.name || !form.branch_id) {
      toast({ title: "Name and branch are required", variant: "destructive" });
      return;
    }
    setSaving(true);

    const { data: { user } } = await supabase.auth.getUser();

    const payload: any = {
      name: form.name,
      description: form.description || null,
      category: form.category,
      branch_id: form.branch_id,
      meeting_day: form.meeting_day || null,
      meeting_time: form.meeting_time || null,
      location: form.location || null,
      max_members: form.max_members,
      whatsapp_link: form.whatsapp_link || null,
      image_url: form.image_url || null,
      is_active: form.is_active,
      ...(!editId && { leader_id: user?.id }),
    };

    let error;
    if (editId) {
      ({ error } = await supabase.from("missional_communities").update(payload).eq("id", editId));
    } else {
      ({ error } = await supabase.from("missional_communities").insert(payload));
    }

    if (error) {
      toast({ title: "Error saving community", description: error.message, variant: "destructive" });
    } else {
      toast({ title: editId ? "Community updated" : "Community created" });
      setDialogOpen(false);
      fetchAll();
    }
    setSaving(false);
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    const { error } = await supabase.from("missional_communities").delete().eq("id", deleteId);
    if (error) {
      toast({ title: "Error deleting", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Community deleted" });
      fetchAll();
    }
    setDeleteId(null);
  };

  // ── WhatsApp Groups Management ──
  const openGroupsDialog = async (c: Community) => {
    setGroupsCommunity(c);
    setGroupsDialogOpen(true);
    setGroupForm({ name: "", whatsapp_link: "" });
    setEditingGroupId(null);
    await fetchGroups(c.id);
  };

  const fetchGroups = async (communityId: string) => {
    setGroupsLoading(true);
    const { data } = await supabase
      .from("community_whatsapp_groups")
      .select("*")
      .eq("community_id", communityId)
      .order("sort_order");
    if (data) setGroups(data);
    setGroupsLoading(false);
  };

  const handleSaveGroup = async () => {
    if (!groupsCommunity || !groupForm.name || !groupForm.whatsapp_link) {
      toast({ title: "Name and link are required", variant: "destructive" });
      return;
    }

    let error;
    if (editingGroupId) {
      ({ error } = await supabase
        .from("community_whatsapp_groups")
        .update({ name: groupForm.name, whatsapp_link: groupForm.whatsapp_link })
        .eq("id", editingGroupId));
    } else {
      ({ error } = await supabase.from("community_whatsapp_groups").insert({
        community_id: groupsCommunity.id,
        name: groupForm.name,
        whatsapp_link: groupForm.whatsapp_link,
        sort_order: groups.length,
      }));
    }

    if (error) {
      toast({ title: "Error saving group", description: error.message, variant: "destructive" });
    } else {
      toast({ title: editingGroupId ? "Group updated" : "Group added" });
      setGroupForm({ name: "", whatsapp_link: "" });
      setEditingGroupId(null);
      await fetchGroups(groupsCommunity.id);
    }
  };

  const handleDeleteGroup = async (groupId: string) => {
    if (!groupsCommunity) return;
    const { error } = await supabase.from("community_whatsapp_groups").delete().eq("id", groupId);
    if (error) {
      toast({ title: "Error deleting group", description: error.message, variant: "destructive" });
    } else {
      await fetchGroups(groupsCommunity.id);
    }
  };

  const startEditGroup = (g: WhatsAppGroup) => {
    setEditingGroupId(g.id);
    setGroupForm({ name: g.name, whatsapp_link: g.whatsapp_link });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Communities ({communities.length})</h2>
        <Button onClick={openCreate}><Plus className="h-4 w-4 mr-2" />Add Community</Button>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Branch</TableHead>
            <TableHead>WhatsApp</TableHead>
            <TableHead>Active</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {communities.map((c) => (
            <TableRow key={c.id}>
              <TableCell className="font-medium">{c.name}</TableCell>
              <TableCell>
                <Badge variant="outline">
                  {CATEGORIES.find((cat) => cat.value === c.category)?.label || c.category}
                </Badge>
              </TableCell>
              <TableCell>{c.branches?.name}</TableCell>
              <TableCell>
                {c.whatsapp_link ? (
                  <a href={c.whatsapp_link} target="_blank" rel="noopener noreferrer" className="text-[#25D366] hover:underline inline-flex items-center gap-1">
                    <ExternalLink className="h-3 w-3" /> Community
                  </a>
                ) : (
                  <span className="text-muted-foreground text-xs">—</span>
                )}
              </TableCell>
              <TableCell>
                <Badge variant={c.is_active ? "default" : "secondary"}>
                  {c.is_active ? "Active" : "Inactive"}
                </Badge>
              </TableCell>
              <TableCell className="text-right space-x-1">
                <Button variant="ghost" size="icon" onClick={() => openGroupsDialog(c)} title="Manage WhatsApp Groups">
                  <MessageCircle className="h-4 w-4 text-[#25D366]" />
                </Button>
                <Button variant="ghost" size="icon" onClick={() => openEdit(c)}><Pencil className="h-4 w-4" /></Button>
                <Button variant="ghost" size="icon" onClick={() => setDeleteId(c.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editId ? "Edit Community" : "Add Community"}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div>
              <Label>Name *</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <Label>Description</Label>
              <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Category</Label>
                <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Branch *</Label>
                <Select value={form.branch_id} onValueChange={(v) => setForm({ ...form, branch_id: v })}>
                  <SelectTrigger><SelectValue placeholder="Select branch" /></SelectTrigger>
                  <SelectContent>
                    {branches.map((b) => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Meeting Day</Label>
                <Select value={form.meeting_day} onValueChange={(v) => setForm({ ...form, meeting_day: v })}>
                  <SelectTrigger><SelectValue placeholder="Select day" /></SelectTrigger>
                  <SelectContent>
                    {DAYS.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Meeting Time</Label>
                <Input value={form.meeting_time} onChange={(e) => setForm({ ...form, meeting_time: e.target.value })} placeholder="e.g. 6:00 PM" />
              </div>
            </div>
            <div>
              <Label>Location</Label>
              <Input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
            </div>
            <div>
              <Label>Max Members</Label>
              <Input type="number" value={form.max_members} onChange={(e) => setForm({ ...form, max_members: parseInt(e.target.value) || 1024 })} />
            </div>
            <div>
              <Label>WhatsApp Community Link</Label>
              <Input value={form.whatsapp_link} onChange={(e) => setForm({ ...form, whatsapp_link: e.target.value })} placeholder="https://chat.whatsapp.com/..." />
              <p className="text-xs text-muted-foreground mt-1">Main community link. Use "Manage Groups" to add individual group links.</p>
            </div>
            <div>
              <Label>Image URL</Label>
              <Input value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} placeholder="https://..." />
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={form.is_active} onCheckedChange={(v) => setForm({ ...form, is_active: v })} />
              <Label>Active</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving}>{saving ? "Saving..." : "Save"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* WhatsApp Groups Dialog */}
      <Dialog open={groupsDialogOpen} onOpenChange={setGroupsDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>WhatsApp Groups — {groupsCommunity?.name}</DialogTitle>
          </DialogHeader>

          {/* Add/Edit group form */}
          <div className="space-y-3 border rounded-lg p-4 bg-muted/30">
            <p className="text-sm font-medium">{editingGroupId ? "Edit Group" : "Add New Group"}</p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Group Name *</Label>
                <Input
                  value={groupForm.name}
                  onChange={(e) => setGroupForm({ ...groupForm, name: e.target.value })}
                  placeholder="e.g. Lagos Group"
                />
              </div>
              <div>
                <Label>WhatsApp Link *</Label>
                <Input
                  value={groupForm.whatsapp_link}
                  onChange={(e) => setGroupForm({ ...groupForm, whatsapp_link: e.target.value })}
                  placeholder="https://chat.whatsapp.com/..."
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Button size="sm" onClick={handleSaveGroup}>
                {editingGroupId ? "Update" : "Add Group"}
              </Button>
              {editingGroupId && (
                <Button size="sm" variant="outline" onClick={() => {
                  setEditingGroupId(null);
                  setGroupForm({ name: "", whatsapp_link: "" });
                }}>
                  Cancel
                </Button>
              )}
            </div>
          </div>

          {/* Groups list */}
          <div className="space-y-2">
            {groupsLoading ? (
              <p className="text-sm text-muted-foreground">Loading...</p>
            ) : groups.length === 0 ? (
              <p className="text-sm text-muted-foreground">No groups added yet.</p>
            ) : (
              groups.map((g) => (
                <div key={g.id} className="flex items-center justify-between border rounded-lg p-3">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{g.name}</p>
                    <a href={g.whatsapp_link} target="_blank" rel="noopener noreferrer" className="text-xs text-[#25D366] hover:underline truncate block">
                      {g.whatsapp_link}
                    </a>
                  </div>
                  <div className="flex gap-1 ml-2">
                    <Button variant="ghost" size="icon" onClick={() => startEditGroup(g)}>
                      <Pencil className="h-3 w-3" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDeleteGroup(g.id)}>
                      <Trash2 className="h-3 w-3 text-destructive" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setGroupsDialogOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Community?</AlertDialogTitle>
            <AlertDialogDescription>This will permanently delete this community and remove all members.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
