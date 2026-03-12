import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Plus, Pencil, Trash2, ExternalLink } from "lucide-react";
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

const emptyForm = {
  name: "",
  description: "",
  category: "general",
  branch_id: "",
  meeting_day: "",
  meeting_time: "",
  location: "",
  max_members: 12,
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
      max_members: c.max_members || 12,
      whatsapp_link: (c as any).whatsapp_link || "",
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
                {(c as any).whatsapp_link ? (
                  <a href={(c as any).whatsapp_link} target="_blank" rel="noopener noreferrer" className="text-[#25D366] hover:underline inline-flex items-center gap-1">
                    <ExternalLink className="h-3 w-3" /> Link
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
              <TableCell className="text-right space-x-2">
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
              <Input type="number" value={form.max_members} onChange={(e) => setForm({ ...form, max_members: parseInt(e.target.value) || 12 })} />
            </div>
            <div>
              <Label>WhatsApp Community Link</Label>
              <Input value={form.whatsapp_link} onChange={(e) => setForm({ ...form, whatsapp_link: e.target.value })} placeholder="https://chat.whatsapp.com/..." />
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
