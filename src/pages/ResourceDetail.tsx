import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { formatDistanceToNow, format, parseISO } from "date-fns";
import {
  ArrowLeft,
  Heart,
  MessageCircle,
  Share2,
  Clock,
  Eye,
  Calendar,
  Tag,
  ExternalLink,
  Play,
  FileText,
  Video,
  Music,
  Newspaper,
  Book,
  Send,
  Trash2,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { MainLayout } from "@/components/layout/MainLayout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

interface Resource {
  id: string;
  title: string;
  description: string | null;
  content_type: string;
  content_body: string | null;
  media_url: string | null;
  thumbnail_url: string | null;
  external_link: string | null;
  category: string | null;
  tags: string[] | null;
  duration_minutes: number | null;
  is_featured: boolean | null;
  published_at: string | null;
  view_count: number | null;
  likes_count: number | null;
  comments_count: number | null;
}

interface Comment {
  id: string;
  content: string;
  created_at: string;
  author_id: string;
  author?: { full_name: string | null; avatar_url: string | null };
}

const CONTENT_TYPE_ICONS: Record<string, typeof FileText> = {
  article: FileText,
  video: Video,
  audio: Music,
  newsletter: Newspaper,
  devotional: Book,
};

export default function ResourceDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();

  const [resource, setResource] = useState<Resource | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [isLiked, setIsLiked] = useState(false);
  const [newComment, setNewComment] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);

  useEffect(() => {
    if (id) {
      fetchResource();
      fetchComments();
      if (user) checkIfLiked();
    }
  }, [id, user]);

  // Increment view count once on page load
  useEffect(() => {
    if (id) {
      incrementViewCount();
    }
  }, [id]);

  const fetchResource = async () => {
    const { data, error } = await supabase
      .from("resources")
      .select("*")
      .eq("id", id)
      .eq("is_published", true)
      .single();

    if (error || !data) {
      navigate("/feed");
      return;
    }

    setResource(data);
    setLoading(false);
  };

  const fetchComments = async () => {
    const { data } = await supabase
      .from("resource_comments")
      .select("*")
      .eq("resource_id", id)
      .order("created_at", { ascending: false });

    if (data) {
      // Fetch author profiles
      const commentsWithAuthors = await Promise.all(
        data.map(async (comment) => {
          const { data: profileData } = await supabase.rpc("get_public_profile", {
            profile_id: comment.author_id,
          });
          const profile = profileData?.[0] || null;
          return {
            ...comment,
            author: profile
              ? { full_name: profile.full_name, avatar_url: profile.avatar_url }
              : null,
          };
        })
      );
      setComments(commentsWithAuthors);
    }
  };

  const checkIfLiked = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("resource_likes")
      .select("id")
      .eq("resource_id", id)
      .eq("user_id", user.id)
      .maybeSingle();

    setIsLiked(!!data);
  };

  const incrementViewCount = async () => {
    // Use direct update - increment_resource_view function handles this server-side
    if (id) {
      await supabase
        .from("resources")
        .update({ view_count: (resource?.view_count || 0) + 1 })
        .eq("id", id);
    }
  };

  const handleLike = async () => {
    if (!user) {
      toast({
        title: "Sign in required",
        description: "Please sign in to like content",
        variant: "destructive",
      });
      return;
    }

    if (isLiked) {
      await supabase
        .from("resource_likes")
        .delete()
        .eq("resource_id", id)
        .eq("user_id", user.id);

      setIsLiked(false);
      setResource((prev) =>
        prev ? { ...prev, likes_count: (prev.likes_count || 1) - 1 } : prev
      );
    } else {
      await supabase.from("resource_likes").insert({
        resource_id: id,
        user_id: user.id,
      });

      setIsLiked(true);
      setResource((prev) =>
        prev ? { ...prev, likes_count: (prev.likes_count || 0) + 1 } : prev
      );
    }
  };

  const handleComment = async () => {
    if (!user) {
      toast({
        title: "Sign in required",
        description: "Please sign in to comment",
        variant: "destructive",
      });
      return;
    }

    if (!newComment.trim()) return;

    setSubmittingComment(true);
    const { data, error } = await supabase
      .from("resource_comments")
      .insert({
        resource_id: id,
        author_id: user.id,
        content: newComment.trim(),
      })
      .select()
      .single();

    if (error) {
      toast({
        title: "Error",
        description: "Failed to post comment",
        variant: "destructive",
      });
    } else if (data) {
      const { data: profileData } = await supabase.rpc("get_public_profile", {
        profile_id: user.id,
      });
      const profile = profileData?.[0] || null;

      setComments([
        {
          ...data,
          author: profile
            ? { full_name: profile.full_name, avatar_url: profile.avatar_url }
            : null,
        },
        ...comments,
      ]);
      setNewComment("");
      setResource((prev) =>
        prev ? { ...prev, comments_count: (prev.comments_count || 0) + 1 } : prev
      );
      toast({ title: "Comment posted!" });
    }
    setSubmittingComment(false);
  };

  const handleDeleteComment = async (commentId: string) => {
    const { error } = await supabase
      .from("resource_comments")
      .delete()
      .eq("id", commentId);

    if (!error) {
      setComments(comments.filter((c) => c.id !== commentId));
      setResource((prev) =>
        prev ? { ...prev, comments_count: (prev.comments_count || 1) - 1 } : prev
      );
      toast({ title: "Comment deleted" });
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      await navigator.share({
        title: resource?.title,
        url,
      });
    } else {
      await navigator.clipboard.writeText(url);
      toast({ title: "Link copied!" });
    }
  };

  const getInitials = (name: string | null) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const Icon = resource ? CONTENT_TYPE_ICONS[resource.content_type] || FileText : FileText;

  if (loading) {
    return (
      <MainLayout>
        <div className="container mx-auto px-4 py-24 max-w-4xl">
          <Skeleton className="h-8 w-32 mb-6" />
          <Skeleton className="h-12 w-3/4 mb-4" />
          <Skeleton className="aspect-video w-full mb-8 rounded-2xl" />
          <Skeleton className="h-4 w-full mb-2" />
          <Skeleton className="h-4 w-full mb-2" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      </MainLayout>
    );
  }

  if (!resource) return null;

  return (
    <MainLayout>
      <article className="min-h-screen bg-background">
        {/* Hero Section */}
        <section className="relative py-24 overflow-hidden">
          <div className="absolute inset-0">
            {resource.thumbnail_url ? (
              <img
                src={resource.thumbnail_url}
                alt={resource.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-primary/20 to-secondary/20" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-background/50" />
          </div>

          <div className="container mx-auto px-4 relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-4xl"
            >
              <Button
                variant="ghost"
                className="mb-6 gap-2"
                onClick={() => navigate("/feed")}
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Feed
              </Button>

              <div className="flex flex-wrap gap-2 mb-4">
                <Badge variant="secondary" className="gap-1 capitalize">
                  <Icon className="h-3 w-3" />
                  {resource.content_type}
                </Badge>
                {resource.category && (
                  <Badge variant="outline" className="capitalize">
                    {resource.category}
                  </Badge>
                )}
                {resource.is_featured && (
                  <Badge className="bg-primary">Featured</Badge>
                )}
              </div>

              <h1 className="text-3xl md:text-4xl lg:text-5xl font-display font-bold mb-4">
                {resource.title}
              </h1>

              {resource.description && (
                <p className="text-lg text-muted-foreground mb-6">
                  {resource.description}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                {resource.published_at && (
                  <span className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    {format(parseISO(resource.published_at), "MMMM d, yyyy")}
                  </span>
                )}
                {resource.duration_minutes && (
                  <span className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    {resource.duration_minutes} min read
                  </span>
                )}
                <span className="flex items-center gap-1">
                  <Eye className="h-4 w-4" />
                  {resource.view_count || 0} views
                </span>
              </div>
            </motion.div>
          </div>
        </section>

        <div className="container mx-auto px-4 pb-16 max-w-4xl">
          {/* Media Content */}
          {(resource.content_type === "video" || resource.content_type === "audio") &&
            resource.media_url && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-8"
              >
                {resource.content_type === "video" ? (
                  <div className="aspect-video rounded-2xl overflow-hidden bg-black">
                    <iframe
                      src={resource.media_url}
                      className="w-full h-full"
                      allowFullScreen
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    />
                  </div>
                ) : (
                  <audio src={resource.media_url} controls className="w-full" />
                )}
              </motion.div>
            )}

          {/* External Link */}
          {resource.external_link && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8"
            >
              <Button asChild size="lg" className="gap-2">
                <a
                  href={resource.external_link}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLink className="h-4 w-4" />
                  Read Full Article
                </a>
              </Button>
            </motion.div>
          )}

          {/* Content Body */}
          {resource.content_body && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="prose prose-lg dark:prose-invert max-w-none mb-8"
              dangerouslySetInnerHTML={{ __html: resource.content_body }}
            />
          )}

          {/* Tags */}
          {resource.tags && resource.tags.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-wrap gap-2 mb-8"
            >
              {resource.tags.map((tag) => (
                <Badge key={tag} variant="outline" className="gap-1">
                  <Tag className="h-3 w-3" />
                  {tag}
                </Badge>
              ))}
            </motion.div>
          )}

          {/* Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-4 mb-8"
          >
            <Button
              variant={isLiked ? "default" : "outline"}
              className="gap-2"
              onClick={handleLike}
            >
              <Heart className={`h-4 w-4 ${isLiked ? "fill-current" : ""}`} />
              {resource.likes_count || 0}
            </Button>
            <Button variant="outline" className="gap-2" onClick={handleShare}>
              <Share2 className="h-4 w-4" />
              Share
            </Button>
          </motion.div>

          <Separator className="my-8" />

          {/* Comments Section */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <MessageCircle className="h-5 w-5" />
              Comments ({resource.comments_count || 0})
            </h2>

            {/* New Comment Form */}
            {user ? (
              <div className="glass-card rounded-2xl p-4">
                <Textarea
                  placeholder="Share your thoughts..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  className="min-h-[100px] mb-4"
                />
                <Button
                  onClick={handleComment}
                  disabled={!newComment.trim() || submittingComment}
                  className="gap-2"
                >
                  <Send className="h-4 w-4" />
                  {submittingComment ? "Posting..." : "Post Comment"}
                </Button>
              </div>
            ) : (
              <div className="glass-card rounded-2xl p-6 text-center">
                <p className="text-muted-foreground mb-4">
                  Sign in to join the conversation
                </p>
                <Button asChild>
                  <Link to="/auth">Sign In</Link>
                </Button>
              </div>
            )}

            {/* Comments List */}
            <div className="space-y-4">
              {comments.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  No comments yet. Be the first to share your thoughts!
                </p>
              ) : (
                comments.map((comment) => (
                  <motion.div
                    key={comment.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="glass-card rounded-xl p-4"
                  >
                    <div className="flex items-start gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={comment.author?.avatar_url || undefined} />
                        <AvatarFallback>
                          {getInitials(comment.author?.full_name || null)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-semibold">
                            {comment.author?.full_name || "Anonymous"}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {formatDistanceToNow(parseISO(comment.created_at), {
                              addSuffix: true,
                            })}
                          </span>
                        </div>
                        <p className="text-sm">{comment.content}</p>
                        {user?.id === comment.author_id && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="mt-2 text-destructive hover:text-destructive h-auto p-0"
                            onClick={() => handleDeleteComment(comment.id)}
                          >
                            <Trash2 className="h-3 w-3 mr-1" />
                            Delete
                          </Button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </motion.section>
        </div>
      </article>
    </MainLayout>
  );
}
