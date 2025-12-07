import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { formatDistanceToNow, parseISO } from "date-fns";
import {
  Heart,
  MessageCircle,
  Share2,
  MoreHorizontal,
  Send,
  Image as ImageIcon,
  Smile,
  Pin,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { MainLayout } from "@/components/layout/MainLayout";
import type { Tables } from "@/integrations/supabase/types";

type Post = Tables<"posts"> & {
  profiles?: { full_name: string | null; avatar_url: string | null } | null;
};

const Feed = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [posts, setPosts] = useState<Post[]>([]);
  const [newPost, setNewPost] = useState("");
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const [likedPosts, setLikedPosts] = useState<string[]>([]);

  useEffect(() => {
    fetchPosts();
    if (user) fetchUserLikes();
  }, [user]);

  const fetchPosts = async () => {
    // Fetch posts first
    const { data: postsData } = await supabase
      .from("posts")
      .select("*")
      .order("is_pinned", { ascending: false })
      .order("created_at", { ascending: false });

    if (postsData) {
      // Fetch author profiles using security definer function
      const postsWithProfiles = await Promise.all(
        postsData.map(async (post) => {
          const { data: profileData } = await supabase
            .rpc("get_public_profile", { profile_id: post.author_id });
          
          const profile = profileData?.[0] || null;
          return {
            ...post,
            profiles: profile ? { full_name: profile.full_name, avatar_url: profile.avatar_url } : null,
          };
        })
      );
      setPosts(postsWithProfiles);
    }
    setLoading(false);
  };

  const fetchUserLikes = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("post_likes")
      .select("post_id")
      .eq("user_id", user.id);

    if (data) setLikedPosts(data.map((l) => l.post_id));
  };

  const handlePost = async () => {
    if (!user || !newPost.trim()) return;

    setPosting(true);
    const { data, error } = await supabase
      .from("posts")
      .insert({
        content: newPost,
        author_id: user.id,
      })
      .select("*")
      .single();

    if (error) {
      toast({
        title: "Error",
        description: "Failed to create post",
        variant: "destructive",
      });
    } else if (data) {
      // Fetch the user's own profile for display
      const { data: profileData } = await supabase
        .rpc("get_public_profile", { profile_id: user.id });
      
      const profile = profileData?.[0] || null;
      const postWithProfile = {
        ...data,
        profiles: profile ? { full_name: profile.full_name, avatar_url: profile.avatar_url } : null,
      };
      setPosts([postWithProfile, ...posts]);
      setNewPost("");
      toast({ title: "Posted!" });
    }
    setPosting(false);
  };

  const handleLike = async (postId: string) => {
    if (!user) {
      toast({
        title: "Sign in required",
        description: "Please sign in to like posts",
        variant: "destructive",
      });
      return;
    }

    const isLiked = likedPosts.includes(postId);

    if (isLiked) {
      await supabase
        .from("post_likes")
        .delete()
        .eq("post_id", postId)
        .eq("user_id", user.id);

      setLikedPosts(likedPosts.filter((id) => id !== postId));
      setPosts(
        posts.map((p) =>
          p.id === postId ? { ...p, likes_count: (p.likes_count || 1) - 1 } : p
        )
      );
    } else {
      await supabase.from("post_likes").insert({
        post_id: postId,
        user_id: user.id,
      });

      setLikedPosts([...likedPosts, postId]);
      setPosts(
        posts.map((p) =>
          p.id === postId ? { ...p, likes_count: (p.likes_count || 0) + 1 } : p
        )
      );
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

  const getPostTypeColor = (type: string | null) => {
    switch (type) {
      case "testimony":
        return "bg-green-500/10 text-green-500 border-green-500/20";
      case "prayer":
        return "bg-purple-500/10 text-purple-500 border-purple-500/20";
      case "announcement":
        return "bg-blue-500/10 text-blue-500 border-blue-500/20";
      default:
        return "";
    }
  };

  return (
    <MainLayout>
      <div className="min-h-screen bg-background">
        {/* Header */}
        <section className="py-12 bg-gradient-to-br from-secondary/10 via-background to-accent/10">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center"
            >
              <h1 className="text-4xl md:text-5xl font-display font-bold mb-4">
                Community <span className="gradient-text">Feed</span>
              </h1>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Share testimonies, prayer requests, and stay connected with The Discovery family
              </p>
            </motion.div>
          </div>
        </section>

        <div className="container mx-auto px-4 py-8 max-w-2xl">
          {/* Create Post */}
          {user ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card rounded-2xl p-4 mb-8 border border-border"
            >
              <div className="flex gap-3">
                <Avatar>
                  <AvatarImage src="" />
                  <AvatarFallback className="bg-primary/10 text-primary">
                    {getInitials(user.user_metadata?.full_name)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-grow">
                  <Textarea
                    placeholder="Share something with the community..."
                    value={newPost}
                    onChange={(e) => setNewPost(e.target.value)}
                    className="min-h-[100px] border-0 bg-transparent resize-none focus-visible:ring-0 p-0"
                  />
                  <div className="flex items-center justify-between pt-3 border-t border-border">
                    <div className="flex gap-2">
                      <Button variant="ghost" size="sm" className="text-muted-foreground">
                        <ImageIcon className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" className="text-muted-foreground">
                        <Smile className="h-4 w-4" />
                      </Button>
                    </div>
                    <Button
                      onClick={handlePost}
                      disabled={!newPost.trim() || posting}
                      size="sm"
                    >
                      <Send className="h-4 w-4 mr-2" />
                      Post
                    </Button>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <div className="glass-card rounded-2xl p-6 mb-8 text-center border border-border">
              <p className="text-muted-foreground mb-3">Sign in to share with the community</p>
              <Button asChild>
                <a href="/auth">Sign In</a>
              </Button>
            </div>
          )}

          {/* Posts */}
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-48 rounded-2xl bg-muted animate-pulse" />
              ))}
            </div>
          ) : posts.length === 0 ? (
            <div className="text-center py-16">
              <MessageCircle className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">No posts yet</h3>
              <p className="text-muted-foreground">Be the first to share something!</p>
            </div>
          ) : (
            <AnimatePresence>
              <div className="space-y-4">
                {posts.map((post, index) => {
                  const isLiked = likedPosts.includes(post.id);

                  return (
                    <motion.div
                      key={post.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ delay: index * 0.05 }}
                      className="glass-card rounded-2xl p-5 border border-border hover:shadow-md transition-shadow"
                    >
                      {/* Post Header */}
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <Avatar>
                            <AvatarImage src={post.profiles?.avatar_url || ""} />
                            <AvatarFallback className="bg-primary/10 text-primary">
                              {getInitials(post.profiles?.full_name)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-semibold">
                                {post.profiles?.full_name || "Anonymous"}
                              </span>
                              {post.is_pinned && (
                                <Pin className="h-3 w-3 text-primary" />
                              )}
                            </div>
                            <span className="text-sm text-muted-foreground">
                              {formatDistanceToNow(parseISO(post.created_at!), {
                                addSuffix: true,
                              })}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {post.post_type && post.post_type !== "general" && (
                            <Badge
                              variant="outline"
                              className={getPostTypeColor(post.post_type)}
                            >
                              {post.post_type}
                            </Badge>
                          )}
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>

                      {/* Post Content */}
                      <p className="text-foreground whitespace-pre-wrap mb-4">
                        {post.content}
                      </p>

                      {post.image_url && (
                        <img
                          src={post.image_url}
                          alt="Post image"
                          className="rounded-xl mb-4 w-full"
                        />
                      )}

                      {/* Post Actions */}
                      <div className="flex items-center gap-6 pt-3 border-t border-border">
                        <button
                          onClick={() => handleLike(post.id)}
                          className={`flex items-center gap-2 text-sm transition-colors ${
                            isLiked
                              ? "text-red-500"
                              : "text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          <Heart
                            className={`h-5 w-5 ${isLiked ? "fill-current" : ""}`}
                          />
                          {post.likes_count || 0}
                        </button>
                        <button className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
                          <MessageCircle className="h-5 w-5" />
                          {post.comments_count || 0}
                        </button>
                        <button className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
                          <Share2 className="h-5 w-5" />
                          Share
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </AnimatePresence>
          )}
        </div>
      </div>
    </MainLayout>
  );
};

export default Feed;
