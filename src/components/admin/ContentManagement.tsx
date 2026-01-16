import { useState, useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useNotifications } from "@/hooks/useNotifications";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  Plus,
  Pencil,
  Trash2,
  FileText,
  Video,
  Music,
  Newspaper,
  Book,
  RefreshCw,
  ExternalLink,
  Eye,
  Upload,
  ImageIcon,
  X,
  Loader2,
  Bell,
} from "lucide-react";
import { format } from "date-fns";
import { useAuth } from "@/contexts/AuthContext";
import { RichTextEditor } from "@/components/ui/RichTextEditor";

interface Resource {
  id: string;
  title: string;
  description: string | null;
  content_type: string;
  content_body: string | null;
  media_url: string | null;
  thumbnail_url: string | null;
  external_link: string | null;
  author_id: string | null;
  category: string | null;
  tags: string[] | null;
  duration_minutes: number | null;
  is_featured: boolean | null;
  is_published: boolean | null;
  published_at: string | null;
  view_count: number | null;
  created_at: string | null;
}

const CONTENT_TYPES = [
  { value: "article", label: "Article", icon: FileText },
  { value: "video", label: "Video", icon: Video },
  { value: "audio", label: "Audio", icon: Music },
  { value: "newsletter", label: "Newsletter", icon: Newspaper },
  { value: "devotional", label: "Devotional", icon: Book },
];

const CATEGORIES = [
  "Faith",
  "Family",
  "Leadership",
  "Worship",
  "Community",
  "Youth",
  "Outreach",
  "Prayer",
  "Teaching",
];

export function ContentManagement() {
  const { user } = useAuth();
  const { notifyAllUsers } = useNotifications();
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingResource, setEditingResource] = useState<Resource | null>(null);
  const [filter, setFilter] = useState<string>("all");
  const [uploading, setUploading] = useState(false);
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaInputRef = useRef<HTMLInputElement>(null);
  const [sendNotification, setSendNotification] = useState(true);

  // Form state
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    content_type: "article",
    content_body: "",
    media_url: "",
    thumbnail_url: "",
    external_link: "",
    category: "",
    tags: "",
    duration_minutes: "",
    is_featured: false,
    is_published: false,
  });

  useEffect(() => {
    fetchResources();
  }, [filter]);

  const fetchResources = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from("resources")
        .select("*")
        .order("created_at", { ascending: false });

      if (filter !== "all") {
        query = query.eq("content_type", filter);
      }

      const { data, error } = await query;

      if (error) throw error;
      setResources(data || []);
    } catch (error: any) {
      toast.error("Failed to fetch resources: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const resourceData = {
        title: formData.title,
        description: formData.description || null,
        content_type: formData.content_type,
        content_body: formData.content_body || null,
        media_url: formData.media_url || null,
        thumbnail_url: formData.thumbnail_url || null,
        external_link: formData.external_link || null,
        category: formData.category || null,
        tags: formData.tags ? formData.tags.split(",").map((t) => t.trim()) : null,
        duration_minutes: formData.duration_minutes ? parseInt(formData.duration_minutes) : null,
        is_featured: formData.is_featured,
        is_published: formData.is_published,
        published_at: formData.is_published ? new Date().toISOString() : null,
        author_id: user?.id || null,
      };

      if (editingResource) {
        const { error } = await supabase
          .from("resources")
          .update(resourceData)
          .eq("id", editingResource.id);

        if (error) throw error;
        toast.success("Resource updated successfully");
      } else {
        const { error } = await supabase.from("resources").insert(resourceData);

        if (error) throw error;

        // Send notification if enabled and published
        if (sendNotification && formData.is_published) {
          const contentTypeLabel = CONTENT_TYPES.find(ct => ct.value === formData.content_type)?.label || "Content";
          await notifyAllUsers({
            title: `New ${contentTypeLabel}: ${formData.title}`,
            message: formData.description || `Check out our latest ${contentTypeLabel.toLowerCase()}!`,
            type: "content",
            link: "/feed",
          });
        }

        toast.success("Resource created successfully");
      }

      setIsDialogOpen(false);
      resetForm();
      fetchResources();
    } catch (error: any) {
      toast.error("Failed to save resource: " + error.message);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this resource?")) return;

    try {
      const { error } = await supabase.from("resources").delete().eq("id", id);

      if (error) throw error;
      toast.success("Resource deleted successfully");
      fetchResources();
    } catch (error: any) {
      toast.error("Failed to delete resource: " + error.message);
    }
  };

  const handleEdit = (resource: Resource) => {
    setEditingResource(resource);
    setFormData({
      title: resource.title,
      description: resource.description || "",
      content_type: resource.content_type,
      content_body: resource.content_body || "",
      media_url: resource.media_url || "",
      thumbnail_url: resource.thumbnail_url || "",
      external_link: resource.external_link || "",
      category: resource.category || "",
      tags: resource.tags?.join(", ") || "",
      duration_minutes: resource.duration_minutes?.toString() || "",
      is_featured: resource.is_featured || false,
      is_published: resource.is_published || false,
    });
    setIsDialogOpen(true);
  };

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      content_type: "article",
      content_body: "",
      media_url: "",
      thumbnail_url: "",
      external_link: "",
      category: "",
      tags: "",
      duration_minutes: "",
      is_featured: false,
      is_published: false,
    });
    setEditingResource(null);
  };

  const syncSubstack = async () => {
    setSyncing(true);
    try {
      const { data, error } = await supabase.functions.invoke("sync-substack", {
        body: { substackUrl: "https://thediscoverymarylandlagos.substack.com/feed" },
      });

      if (error) throw error;
      toast.success(`Synced ${data?.imported || 0} newsletters from Substack`);
      fetchResources();
    } catch (error: any) {
      toast.error("Failed to sync Substack: " + error.message);
    } finally {
      setSyncing(false);
    }
  };

  const getContentTypeIcon = (type: string) => {
    const contentType = CONTENT_TYPES.find((ct) => ct.value === type);
    const Icon = contentType?.icon || FileText;
    return <Icon className="h-4 w-4" />;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-2">
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Content</SelectItem>
              {CONTENT_TYPES.map((type) => (
                <SelectItem key={type.value} value={type.value}>
                  {type.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex gap-2">
          <Button variant="outline" onClick={syncSubstack} disabled={syncing}>
            <RefreshCw className={`h-4 w-4 mr-2 ${syncing ? "animate-spin" : ""}`} />
            Sync Substack
          </Button>
          <Dialog open={isDialogOpen} onOpenChange={(open) => {
            setIsDialogOpen(open);
            if (!open) resetForm();
          }}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Content
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editingResource ? "Edit Content" : "Add New Content"}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <Label htmlFor="title">Title *</Label>
                    <Input
                      id="title"
                      value={formData.title}
                      onChange={(e) =>
                        setFormData({ ...formData, title: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="content_type">Content Type</Label>
                    <Select
                      value={formData.content_type}
                      onValueChange={(value) =>
                        setFormData({ ...formData, content_type: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {CONTENT_TYPES.map((type) => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="category">Category</Label>
                    <Select
                      value={formData.category}
                      onValueChange={(value) =>
                        setFormData({ ...formData, category: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {CATEGORIES.map((cat) => (
                          <SelectItem key={cat} value={cat.toLowerCase()}>
                            {cat}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="col-span-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) =>
                        setFormData({ ...formData, description: e.target.value })
                      }
                      rows={2}
                    />
                  </div>

                  {(formData.content_type === "article" ||
                    formData.content_type === "devotional") && (
                    <div className="col-span-2">
                      <Label>Content Body</Label>
                      <div className="mt-2">
                        <RichTextEditor
                          content={formData.content_body}
                          onChange={(content) =>
                            setFormData({ ...formData, content_body: content })
                          }
                          placeholder="Write your article content here..."
                        />
                      </div>
                    </div>
                  )}

                  {(formData.content_type === "video" ||
                    formData.content_type === "audio") && (
                    <>
                      <div className="col-span-2">
                        <Label>Media File</Label>
                        <div className="mt-2 space-y-3">
                          {/* Media Preview */}
                          {formData.media_url && (
                            <div className="relative">
                              {formData.content_type === "video" ? (
                                <div className="relative w-full max-w-md">
                                  <video
                                    src={formData.media_url}
                                    className="w-full h-40 object-cover rounded-lg border"
                                    controls
                                  />
                                  <Button
                                    type="button"
                                    variant="destructive"
                                    size="icon"
                                    className="absolute -top-2 -right-2 h-6 w-6"
                                    onClick={() => setFormData({ ...formData, media_url: "" })}
                                  >
                                    <X className="h-3 w-3" />
                                  </Button>
                                </div>
                              ) : (
                                <div className="relative flex items-center gap-3 p-3 rounded-lg border bg-muted/50 max-w-md">
                                  <Music className="h-8 w-8 text-primary" />
                                  <div className="flex-1 min-w-0">
                                    <audio src={formData.media_url} controls className="w-full" />
                                  </div>
                                  <Button
                                    type="button"
                                    variant="destructive"
                                    size="icon"
                                    className="h-6 w-6 shrink-0"
                                    onClick={() => setFormData({ ...formData, media_url: "" })}
                                  >
                                    <X className="h-3 w-3" />
                                  </Button>
                                </div>
                              )}
                            </div>
                          )}
                          
                          {/* Upload Button */}
                          <div className="flex gap-2">
                            <input
                              ref={mediaInputRef}
                              type="file"
                              accept={formData.content_type === "video" ? "video/*" : "audio/*"}
                              className="hidden"
                              onChange={async (e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                
                                const isVideo = formData.content_type === "video";
                                const validTypes = isVideo 
                                  ? ["video/mp4", "video/webm", "video/quicktime", "video/x-msvideo"]
                                  : ["audio/mpeg", "audio/wav", "audio/ogg", "audio/mp4", "audio/x-m4a"];
                                
                                if (!validTypes.some(type => file.type.startsWith(type.split('/')[0]))) {
                                  toast.error(`Please select a valid ${isVideo ? 'video' : 'audio'} file`);
                                  return;
                                }
                                
                                if (file.size > 100 * 1024 * 1024) {
                                  toast.error("File must be less than 100MB");
                                  return;
                                }
                                
                                setUploadingMedia(true);
                                try {
                                  const fileExt = file.name.split(".").pop();
                                  const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
                                  const folder = isVideo ? "videos" : "audio";
                                  const filePath = `${folder}/${fileName}`;
                                  
                                  const { error: uploadError } = await supabase.storage
                                    .from("content-media")
                                    .upload(filePath, file);
                                  
                                  if (uploadError) throw uploadError;
                                  
                                  const { data: { publicUrl } } = supabase.storage
                                    .from("content-media")
                                    .getPublicUrl(filePath);
                                  
                                  setFormData({ ...formData, media_url: publicUrl });
                                  toast.success(`${isVideo ? 'Video' : 'Audio'} uploaded successfully`);
                                } catch (error: any) {
                                  toast.error("Failed to upload media: " + error.message);
                                } finally {
                                  setUploadingMedia(false);
                                  if (mediaInputRef.current) {
                                    mediaInputRef.current.value = "";
                                  }
                                }
                              }}
                            />
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => mediaInputRef.current?.click()}
                              disabled={uploadingMedia}
                              className="gap-2"
                            >
                              {uploadingMedia ? (
                                <>
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                  Uploading...
                                </>
                              ) : (
                                <>
                                  <Upload className="h-4 w-4" />
                                  Upload {formData.content_type === "video" ? "Video" : "Audio"}
                                </>
                              )}
                            </Button>
                            <span className="text-sm text-muted-foreground self-center">or paste URL</span>
                          </div>
                          
                          {/* URL Input */}
                          <Input
                            id="media_url"
                            type="url"
                            value={formData.media_url}
                            onChange={(e) =>
                              setFormData({ ...formData, media_url: e.target.value })
                            }
                            placeholder={formData.content_type === "video" 
                              ? "https://youtube.com/watch?v=... or direct video URL" 
                              : "https://... audio file URL"}
                          />
                          <p className="text-xs text-muted-foreground">
                            Max file size: 100MB. Supported: {formData.content_type === "video" ? "MP4, WebM, MOV" : "MP3, WAV, OGG, M4A"}
                          </p>
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="duration">Duration (minutes)</Label>
                        <Input
                          id="duration"
                          type="number"
                          value={formData.duration_minutes}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              duration_minutes: e.target.value,
                            })
                          }
                        />
                      </div>
                    </>
                  )}

                  {formData.content_type === "newsletter" && (
                    <div className="col-span-2">
                      <Label htmlFor="external_link">External Link</Label>
                      <Input
                        id="external_link"
                        type="url"
                        value={formData.external_link}
                        onChange={(e) =>
                          setFormData({ ...formData, external_link: e.target.value })
                        }
                        placeholder="https://substack.com/..."
                      />
                    </div>
                  )}

                  <div className="col-span-2">
                    <Label>Thumbnail Image</Label>
                    <div className="mt-2 space-y-3">
                      {/* Image Preview */}
                      {formData.thumbnail_url && (
                        <div className="relative w-full max-w-xs">
                          <img
                            src={formData.thumbnail_url}
                            alt="Thumbnail preview"
                            className="w-full h-32 object-cover rounded-lg border"
                          />
                          <Button
                            type="button"
                            variant="destructive"
                            size="icon"
                            className="absolute -top-2 -right-2 h-6 w-6"
                            onClick={() => setFormData({ ...formData, thumbnail_url: "" })}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      )}
                      
                      {/* Upload Button */}
                      <div className="flex gap-2">
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            
                            if (!file.type.startsWith("image/")) {
                              toast.error("Please select an image file");
                              return;
                            }
                            
                            if (file.size > 5 * 1024 * 1024) {
                              toast.error("Image must be less than 5MB");
                              return;
                            }
                            
                            setUploading(true);
                            try {
                              const fileExt = file.name.split(".").pop();
                              const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
                              const filePath = `thumbnails/${fileName}`;
                              
                              const { error: uploadError } = await supabase.storage
                                .from("content-images")
                                .upload(filePath, file);
                              
                              if (uploadError) throw uploadError;
                              
                              const { data: { publicUrl } } = supabase.storage
                                .from("content-images")
                                .getPublicUrl(filePath);
                              
                              setFormData({ ...formData, thumbnail_url: publicUrl });
                              toast.success("Image uploaded successfully");
                            } catch (error: any) {
                              toast.error("Failed to upload image: " + error.message);
                            } finally {
                              setUploading(false);
                              if (fileInputRef.current) {
                                fileInputRef.current.value = "";
                              }
                            }
                          }}
                        />
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => fileInputRef.current?.click()}
                          disabled={uploading}
                          className="gap-2"
                        >
                          {uploading ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" />
                              Uploading...
                            </>
                          ) : (
                            <>
                              <Upload className="h-4 w-4" />
                              Upload Image
                            </>
                          )}
                        </Button>
                        <span className="text-sm text-muted-foreground self-center">or</span>
                      </div>
                      
                      {/* URL Input */}
                      <Input
                        id="thumbnail_url"
                        type="url"
                        value={formData.thumbnail_url}
                        onChange={(e) =>
                          setFormData({ ...formData, thumbnail_url: e.target.value })
                        }
                        placeholder="Paste image URL..."
                      />
                    </div>
                  </div>

                  <div className="col-span-2">
                    <Label htmlFor="tags">Tags (comma separated)</Label>
                    <Input
                      id="tags"
                      value={formData.tags}
                      onChange={(e) =>
                        setFormData({ ...formData, tags: e.target.value })
                      }
                      placeholder="faith, prayer, worship"
                    />
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="flex items-center space-x-2">
                      <Switch
                        id="is_featured"
                        checked={formData.is_featured}
                        onCheckedChange={(checked) =>
                          setFormData({ ...formData, is_featured: checked })
                        }
                      />
                      <Label htmlFor="is_featured">Featured</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch
                        id="is_published"
                        checked={formData.is_published}
                        onCheckedChange={(checked) =>
                          setFormData({ ...formData, is_published: checked })
                        }
                      />
                      <Label htmlFor="is_published">Published</Label>
                    </div>
                  </div>

                  {!editingResource && formData.is_published && (
                    <div className="col-span-2 flex items-center space-x-2 p-3 bg-primary/5 rounded-lg border border-primary/20">
                      <Bell className="h-4 w-4 text-primary" />
                      <Switch
                        id="send_notification"
                        checked={sendNotification}
                        onCheckedChange={setSendNotification}
                      />
                      <Label htmlFor="send_notification" className="text-sm">
                        Notify all users about this content
                      </Label>
                    </div>
                  )}
                </div>

                <div className="flex justify-end gap-2 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit">
                    {editingResource ? "Update" : "Create"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Views</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8">
                  Loading...
                </TableCell>
              </TableRow>
            ) : resources.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                  No content found. Add your first piece of content!
                </TableCell>
              </TableRow>
            ) : (
              resources.map((resource) => (
                <TableRow key={resource.id}>
                  <TableCell className="font-medium max-w-[200px] truncate">
                    {resource.title}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getContentTypeIcon(resource.content_type)}
                      <span className="capitalize">{resource.content_type}</span>
                    </div>
                  </TableCell>
                  <TableCell className="capitalize">
                    {resource.category || "-"}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      {resource.is_published ? (
                        <Badge variant="default">Published</Badge>
                      ) : (
                        <Badge variant="secondary">Draft</Badge>
                      )}
                      {resource.is_featured && (
                        <Badge variant="outline">Featured</Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Eye className="h-3 w-3" />
                      {resource.view_count || 0}
                    </div>
                  </TableCell>
                  <TableCell>
                    {resource.created_at
                      ? format(new Date(resource.created_at), "MMM d, yyyy")
                      : "-"}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      {resource.external_link && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => window.open(resource.external_link!, "_blank")}
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleEdit(resource)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(resource.id)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
