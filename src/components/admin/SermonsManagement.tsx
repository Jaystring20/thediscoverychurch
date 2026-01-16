import { useState, useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useNotifications } from "@/hooks/useNotifications";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Plus, Edit, Trash2, Loader2, Play, Music, Download, Upload, ExternalLink, Video, Headphones, Bell } from "lucide-react";
import { format } from "date-fns";
import type { Tables } from "@/integrations/supabase/types";

type Sermon = Tables<"sermons"> & {
  audio_url?: string | null;
  content_category?: string | null;
};

interface SermonFormData {
  title: string;
  description: string;
  speaker: string;
  series_name: string;
  video_url: string;
  audio_url: string;
  thumbnail_url: string;
  duration_minutes: number | null;
  published_date: string;
  is_featured: boolean;
  content_category: string;
}

const INITIAL_FORM_DATA: SermonFormData = {
  title: "",
  description: "",
  speaker: "",
  series_name: "",
  video_url: "",
  audio_url: "",
  thumbnail_url: "",
  duration_minutes: null,
  published_date: new Date().toISOString().split('T')[0],
  is_featured: false,
  content_category: "sermon",
};

export const SermonsManagement = () => {
  const { notifyAllUsers } = useNotifications();
  const [sermons, setSermons] = useState<Sermon[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingSermon, setEditingSermon] = useState<Sermon | null>(null);
  const [formData, setFormData] = useState<SermonFormData>(INITIAL_FORM_DATA);
  const [uploadingAudio, setUploadingAudio] = useState(false);
  const [uploadingThumbnail, setUploadingThumbnail] = useState(false);
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [sendNotification, setSendNotification] = useState(true);
  const audioInputRef = useRef<HTMLInputElement>(null);
  const thumbnailInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchSermons();
  }, []);

  const fetchSermons = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("sermons")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      toast.error("Failed to fetch sermons");
      console.error(error);
    } else {
      setSermons(data || []);
    }
    setLoading(false);
  };

  const extractYouTubeId = (url: string): string | null => {
    const regex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
    const match = url.match(regex);
    return match ? match[1] : null;
  };

  const handleUploadAudio = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    const validTypes = ['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/ogg', 'audio/m4a', 'audio/x-m4a'];
    if (!validTypes.includes(file.type) && !file.name.match(/\.(mp3|wav|ogg|m4a)$/i)) {
      toast.error("Please upload an audio file (MP3, WAV, OGG, or M4A)");
      return;
    }

    // Validate file size (100MB max)
    if (file.size > 100 * 1024 * 1024) {
      toast.error("File size must be less than 100MB");
      return;
    }

    setUploadingAudio(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `sermon-audio-${Date.now()}.${fileExt}`;
      const filePath = `sermons/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('content-media')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('content-media')
        .getPublicUrl(filePath);

      setFormData(prev => ({ ...prev, audio_url: publicUrl }));
      toast.success("Audio uploaded successfully");
    } catch (error: any) {
      console.error("Upload error:", error);
      toast.error(error.message || "Failed to upload audio");
    } finally {
      setUploadingAudio(false);
    }
  };

  const handleUploadThumbnail = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error("Please upload an image file");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be less than 5MB");
      return;
    }

    setUploadingThumbnail(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `sermon-thumb-${Date.now()}.${fileExt}`;
      const filePath = `thumbnails/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('content-media')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('content-media')
        .getPublicUrl(filePath);

      setFormData(prev => ({ ...prev, thumbnail_url: publicUrl }));
      toast.success("Thumbnail uploaded successfully");
    } catch (error: any) {
      console.error("Upload error:", error);
      toast.error(error.message || "Failed to upload thumbnail");
    } finally {
      setUploadingThumbnail(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title.trim()) {
      toast.error("Title is required");
      return;
    }

    setSaving(true);
    try {
      const sermonData = {
        title: formData.title,
        description: formData.description || null,
        speaker: formData.speaker || null,
        series_name: formData.series_name || null,
        video_url: formData.video_url || null,
        audio_url: formData.audio_url || null,
        thumbnail_url: formData.thumbnail_url || null,
        duration_minutes: formData.duration_minutes,
        published_date: formData.published_date || null,
        is_featured: formData.is_featured,
        content_category: formData.content_category,
      };

      if (editingSermon) {
        const { error } = await supabase
          .from("sermons")
          .update(sermonData)
          .eq("id", editingSermon.id);

        if (error) throw error;
        toast.success("Sermon updated successfully");
      } else {
        const { error } = await supabase
          .from("sermons")
          .insert(sermonData);

        if (error) throw error;

        // Send notification if enabled
        if (sendNotification) {
          const isSnippet = formData.content_category === "snippet";
          await notifyAllUsers({
            title: isSnippet ? `New Video Snippet: ${formData.title}` : `New Sermon: ${formData.title}`,
            message: formData.description || `${formData.speaker ? `By ${formData.speaker}. ` : ""}Check it out now!`,
            type: "sermon",
            link: isSnippet ? "/feed" : "/worship",
          });
        }

        toast.success("Sermon created successfully");
      }

      setDialogOpen(false);
      setEditingSermon(null);
      setFormData(INITIAL_FORM_DATA);
      fetchSermons();
    } catch (error: any) {
      console.error("Save error:", error);
      toast.error(error.message || "Failed to save sermon");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (sermon: Sermon) => {
    setEditingSermon(sermon);
    setFormData({
      title: sermon.title,
      description: sermon.description || "",
      speaker: sermon.speaker || "",
      series_name: sermon.series_name || "",
      video_url: sermon.video_url || "",
      audio_url: sermon.audio_url || "",
      thumbnail_url: sermon.thumbnail_url || "",
      duration_minutes: sermon.duration_minutes,
      published_date: sermon.published_date || new Date().toISOString().split('T')[0],
      is_featured: sermon.is_featured || false,
      content_category: sermon.content_category || "sermon",
    });
    setDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this sermon?")) return;

    try {
      const { error } = await supabase
        .from("sermons")
        .delete()
        .eq("id", id);

      if (error) throw error;
      toast.success("Sermon deleted successfully");
      fetchSermons();
    } catch (error: any) {
      console.error("Delete error:", error);
      toast.error(error.message || "Failed to delete sermon");
    }
  };

  const openNewDialog = () => {
    setEditingSermon(null);
    setFormData(INITIAL_FORM_DATA);
    setDialogOpen(true);
  };

  const filteredSermons = filterCategory === "all" 
    ? sermons 
    : sermons.filter(s => s.content_category === filterCategory);

  const getYouTubeThumbnail = (videoUrl: string | null) => {
    if (!videoUrl) return null;
    const videoId = extractYouTubeId(videoUrl);
    return videoId ? `https://img.youtube.com/vi/${videoId}/mqdefault.jpg` : null;
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Video className="h-5 w-5" />
              Sermons Management
            </CardTitle>
            <CardDescription>
              Manage sermons and video snippets. Long-form sermons appear on the Worship page, snippets appear in the Feed.
            </CardDescription>
          </div>
          <div className="flex items-center gap-3">
            <Select value={filterCategory} onValueChange={setFilterCategory}>
              <SelectTrigger className="w-[140px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Content</SelectItem>
                <SelectItem value="sermon">Sermons</SelectItem>
                <SelectItem value="snippet">Snippets</SelectItem>
              </SelectContent>
            </Select>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={openNewDialog}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Sermon
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>
                    {editingSermon ? "Edit Sermon" : "Add New Sermon"}
                  </DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Basic Info */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <Label htmlFor="title">Title *</Label>
                      <Input
                        id="title"
                        value={formData.title}
                        onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                        placeholder="Sermon title"
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="speaker">Speaker</Label>
                      <Input
                        id="speaker"
                        value={formData.speaker}
                        onChange={(e) => setFormData(prev => ({ ...prev, speaker: e.target.value }))}
                        placeholder="Speaker name"
                      />
                    </div>

                    <div>
                      <Label htmlFor="series_name">Series</Label>
                      <Input
                        id="series_name"
                        value={formData.series_name}
                        onChange={(e) => setFormData(prev => ({ ...prev, series_name: e.target.value }))}
                        placeholder="Series name"
                      />
                    </div>

                    <div>
                      <Label htmlFor="published_date">Published Date</Label>
                      <Input
                        id="published_date"
                        type="date"
                        value={formData.published_date}
                        onChange={(e) => setFormData(prev => ({ ...prev, published_date: e.target.value }))}
                      />
                    </div>

                    <div>
                      <Label htmlFor="duration_minutes">Duration (minutes)</Label>
                      <Input
                        id="duration_minutes"
                        type="number"
                        value={formData.duration_minutes || ""}
                        onChange={(e) => setFormData(prev => ({ ...prev, duration_minutes: e.target.value ? parseInt(e.target.value) : null }))}
                        placeholder="Duration in minutes"
                      />
                    </div>

                    <div>
                      <Label htmlFor="content_category">Content Type</Label>
                      <Select 
                        value={formData.content_category} 
                        onValueChange={(value) => setFormData(prev => ({ ...prev, content_category: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="sermon">
                            <span className="flex items-center gap-2">
                              <Video className="h-4 w-4" />
                              Sermon (Long-form, Worship page)
                            </span>
                          </SelectItem>
                          <SelectItem value="snippet">
                            <span className="flex items-center gap-2">
                              <Play className="h-4 w-4" />
                              Snippet (Under 20 min, Feed)
                            </span>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="flex items-center gap-3">
                      <Switch
                        id="is_featured"
                        checked={formData.is_featured}
                        onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_featured: checked }))}
                      />
                      <Label htmlFor="is_featured">Featured</Label>
                    </div>
                  </div>

                  {/* Description */}
                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                      placeholder="Sermon description..."
                      rows={3}
                    />
                  </div>

                  {/* YouTube Video URL */}
                  <div>
                    <Label htmlFor="video_url">YouTube Video URL</Label>
                    <Input
                      id="video_url"
                      value={formData.video_url}
                      onChange={(e) => setFormData(prev => ({ ...prev, video_url: e.target.value }))}
                      placeholder="https://www.youtube.com/watch?v=..."
                    />
                    {formData.video_url && extractYouTubeId(formData.video_url) && (
                      <div className="mt-2 aspect-video max-w-sm rounded-lg overflow-hidden border">
                        <iframe
                          src={`https://www.youtube.com/embed/${extractYouTubeId(formData.video_url)}`}
                          className="w-full h-full"
                          allowFullScreen
                        />
                      </div>
                    )}
                  </div>

                  {/* Audio Upload */}
                  <div>
                    <Label>Audio Version (for download/listening)</Label>
                    <div className="mt-2 space-y-3">
                      {formData.audio_url ? (
                        <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                          <Headphones className="h-5 w-5 text-primary" />
                          <audio controls className="flex-1 h-10">
                            <source src={formData.audio_url} />
                          </audio>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => setFormData(prev => ({ ...prev, audio_url: "" }))}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      ) : (
                        <div className="flex gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => audioInputRef.current?.click()}
                            disabled={uploadingAudio}
                          >
                            {uploadingAudio ? (
                              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            ) : (
                              <Upload className="h-4 w-4 mr-2" />
                            )}
                            Upload Audio
                          </Button>
                          <Input
                            placeholder="Or paste audio URL"
                            value={formData.audio_url}
                            onChange={(e) => setFormData(prev => ({ ...prev, audio_url: e.target.value }))}
                          />
                        </div>
                      )}
                      <input
                        ref={audioInputRef}
                        type="file"
                        accept="audio/*,.mp3,.wav,.ogg,.m4a"
                        onChange={handleUploadAudio}
                        className="hidden"
                      />
                    </div>
                  </div>

                  {/* Thumbnail */}
                  <div>
                    <Label>Thumbnail (optional - auto-generated from YouTube)</Label>
                    <div className="mt-2 space-y-3">
                      {(formData.thumbnail_url || getYouTubeThumbnail(formData.video_url)) && (
                        <div className="relative w-48 rounded-lg overflow-hidden border">
                          <img
                            src={formData.thumbnail_url || getYouTubeThumbnail(formData.video_url) || ""}
                            alt="Thumbnail"
                            className="w-full aspect-video object-cover"
                          />
                          {formData.thumbnail_url && (
                            <Button
                              type="button"
                              variant="destructive"
                              size="icon"
                              className="absolute top-2 right-2 h-6 w-6"
                              onClick={() => setFormData(prev => ({ ...prev, thumbnail_url: "" }))}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          )}
                        </div>
                      )}
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => thumbnailInputRef.current?.click()}
                          disabled={uploadingThumbnail}
                        >
                          {uploadingThumbnail ? (
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          ) : (
                            <Upload className="h-4 w-4 mr-2" />
                          )}
                          Upload Custom
                        </Button>
                        <Input
                          placeholder="Or paste image URL"
                          value={formData.thumbnail_url}
                          onChange={(e) => setFormData(prev => ({ ...prev, thumbnail_url: e.target.value }))}
                          className="flex-1"
                        />
                      </div>
                      <input
                        ref={thumbnailInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleUploadThumbnail}
                        className="hidden"
                      />
                    </div>
                  </div>

                  {!editingSermon && (
                    <div className="flex items-center space-x-2 p-3 bg-primary/5 rounded-lg border border-primary/20">
                      <Bell className="h-4 w-4 text-primary" />
                      <Switch
                        id="send_notification"
                        checked={sendNotification}
                        onCheckedChange={setSendNotification}
                      />
                      <Label htmlFor="send_notification" className="text-sm">
                        Notify all users about this sermon
                      </Label>
                    </div>
                  )}

                  <div className="flex justify-end gap-3 pt-4">
                    <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" disabled={saving}>
                      {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                      {editingSermon ? "Update" : "Create"} Sermon
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : filteredSermons.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <Video className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No sermons found. Add your first sermon to get started.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[80px]">Thumb</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Speaker</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Media</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSermons.map((sermon) => (
                  <TableRow key={sermon.id}>
                    <TableCell>
                      <div className="w-16 h-10 rounded overflow-hidden bg-muted">
                        {(sermon.thumbnail_url || getYouTubeThumbnail(sermon.video_url)) ? (
                          <img
                            src={sermon.thumbnail_url || getYouTubeThumbnail(sermon.video_url) || ""}
                            alt={sermon.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Play className="h-4 w-4 text-muted-foreground" />
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium line-clamp-1">{sermon.title}</div>
                        {sermon.series_name && (
                          <div className="text-xs text-muted-foreground">{sermon.series_name}</div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{sermon.speaker || "-"}</TableCell>
                    <TableCell>
                      <Badge variant={sermon.content_category === "snippet" ? "secondary" : "default"}>
                        {sermon.content_category === "snippet" ? "Snippet" : "Sermon"}
                      </Badge>
                      {sermon.is_featured && (
                        <Badge variant="outline" className="ml-1">Featured</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      {sermon.duration_minutes ? `${sermon.duration_minutes} min` : "-"}
                    </TableCell>
                    <TableCell>
                      {sermon.published_date 
                        ? format(new Date(sermon.published_date), "MMM d, yyyy")
                        : "-"
                      }
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {sermon.video_url && (
                          <a
                            href={sermon.video_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary hover:text-primary/80"
                            title="Watch on YouTube"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        )}
                        {sermon.audio_url && (
                          <a
                            href={sermon.audio_url}
                            download
                            className="text-primary hover:text-primary/80"
                            title="Download Audio"
                          >
                            <Music className="h-4 w-4" />
                          </a>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEdit(sermon)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(sermon.id)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
