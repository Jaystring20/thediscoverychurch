import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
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
  Sparkles,
  Filter,
  FileText,
  Video,
  Music,
  Newspaper,
  Book,
  Users,
  ExternalLink,
  Play,
  Clock,
  Eye,
  Megaphone,
  HandHeart,
  MessageSquareHeart,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useBranch } from "@/contexts/BranchContext";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { MainLayout } from "@/components/layout/MainLayout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Tables } from "@/integrations/supabase/types";
import testimonyMoment from "@/assets/testimony-moment.jpg";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Post = Tables<"posts"> & {
  profiles?: { full_name: string | null; avatar_url: string | null } | null;
  community_name?: string | null;
};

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

interface UserCommunity {
  id: string;
  name: string;
}

const POST_TYPES = [
  { value: "general", label: "General", icon: MessageCircle },
  { value: "testimony", label: "Testimony", icon: HandHeart },
  { value: "prayer", label: "Prayer", icon: MessageSquareHeart },
  { value: "announcement", label: "Announcement", icon: Megaphone },
];

const CONTENT_TABS = [
  { value: "all", label: "All", icon: Sparkles },
  { value: "article", label: "Articles", icon: FileText },
  { value: "video", label: "Videos", icon: Video },
  { value: "audio", label: "Audio", icon: Music },
  { value: "newsletter", label: "Newsletters", icon: Newspaper },
  { value: "community", label: "Community", icon: Users },
];

const Feed = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const communityFilterParam = searchParams.get("community");
  const { user } = useAuth();
  const { userBranch, allBranches } = useBranch();
  const { toast } = useToast();
  const [posts, setPosts] = useState<Post[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const [newPost, setNewPost] = useState("");
  const [newPostType, setNewPostType] = useState("general");
  const [newPostCommunityId, setNewPostCommunityId] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const [likedPosts, setLikedPosts] = useState<string[]>([]);
  const [branchFilter, setBranchFilter] = useState<string>("all");
  const [activeTab, setActiveTab] = useState(communityFilterParam ? "community" : "all");
  const [userCommunities, setUserCommunities] = useState<UserCommunity[]>([]);
  const [userCommunityIds, setUserCommunityIds] = useState<string[]>([]);

  useEffect(() => {
    fetchPosts();
    fetchResources();
    if (user) {
      fetchUserLikes();
      fetchUserCommunities();
    }
  }, [user]);

  const fetchResources = async () => {
    const { data } = await supabase
      .from("resources")
      .select("*")
      .eq("is_published", true)
      .order("published_at", { ascending: false });

    if (data) {
      setResources(data);
    }
  };

  const fetchPosts = async () => {
    const { data: postsData } = await (supabase
      .from("posts")
      .select("*, missional_communities(name)") as any)
      .order("is_pinned", { ascending: false })
      .order("created_at", { ascending: false });

    if (postsData) {
      const postsWithProfiles = await Promise.all(
        (postsData as any[]).map(async (post: any) => {
          const { data: profileData } = await supabase
            .rpc("get_public_profile", { profile_id: post.author_id });
          
          const profile = profileData?.[0] || null;
          return {
            ...post,
            community_name: post.missional_communities?.name || null,
            profiles: profile ? { full_name: profile.full_name, avatar_url: profile.avatar_url } : null,
          };
        })
      );
      setPosts(postsWithProfiles);
    }
    setLoading(false);
  };

  const fetchUserCommunities = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("community_members")
      .select("community_id, missional_communities(id, name)")
      .eq("user_id", user.id);

    if (data) {
      const communities = data
        .map((m: any) => m.missional_communities)
        .filter(Boolean) as UserCommunity[];
      setUserCommunities(communities);
      setUserCommunityIds(communities.map((c) => c.id));
    }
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
    const insertPayload: any = {
      content: newPost,
      author_id: user.id,
      post_type: newPostType,
    };
    if (newPostCommunityId && newPostCommunityId !== "none") {
      insertPayload.community_id = newPostCommunityId;
    }

    const { data, error } = await (supabase
      .from("posts")
      .insert(insertPayload) as any)
      .select("*, missional_communities(name)")
      .single();

    if (error) {
      toast({
        title: "Error",
        description: "Failed to create post",
        variant: "destructive",
      });
    } else if (data) {
      const { data: profileData } = await supabase
        .rpc("get_public_profile", { profile_id: user.id });
      
      const profile = profileData?.[0] || null;
      const postWithProfile = {
        ...data,
        community_name: (data as any).missional_communities?.name || null,
        profiles: profile ? { full_name: profile.full_name, avatar_url: profile.avatar_url } : null,
      };
      setPosts([postWithProfile, ...posts]);
      setNewPost("");
      setNewPostType("general");
      setNewPostCommunityId("");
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

  const getContentTypeIcon = (type: string) => {
    switch (type) {
      case "article":
        return FileText;
      case "video":
        return Video;
      case "audio":
        return Music;
      case "newsletter":
        return Newspaper;
      case "devotional":
        return Book;
      default:
        return FileText;
    }
  };

  // Filter posts by branch, community tab, and community URL param
  const filteredPosts = posts
    .filter((p) => {
      // Community tab: show only posts from user's joined communities
      if (activeTab === "community") {
        if (communityFilterParam) {
          return (p as any).community_id === communityFilterParam;
        }
        return (p as any).community_id && userCommunityIds.includes((p as any).community_id);
      }
      return branchFilter === "all" || p.branch_id === branchFilter;
    })
    .sort((a, b) => {
      if (userBranch) {
        const aIsUserBranch = a.branch_id === userBranch.id;
        const bIsUserBranch = b.branch_id === userBranch.id;
        if (aIsUserBranch && !bIsUserBranch) return -1;
        if (!aIsUserBranch && bIsUserBranch) return 1;
      }
      return 0;
    });

  // Filter resources by content type
  const filteredResources = activeTab === "all" || activeTab === "community"
    ? resources
    : resources.filter((r) => r.content_type === activeTab);

  // Featured resources
  const featuredResources = resources.filter((r) => r.is_featured);

  const ResourceCard = ({ resource }: { resource: Resource }) => {
    const Icon = getContentTypeIcon(resource.content_type);
    
    const handleClick = () => {
      // Navigate to detail page for all content types
      navigate(`/feed/${resource.id}`);
    };
    
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card-strong rounded-2xl overflow-hidden hover-lift group cursor-pointer"
        onClick={handleClick}
      >
        {/* Thumbnail */}
        <div className="relative aspect-video bg-muted">
          {resource.thumbnail_url ? (
            <img
              src={resource.thumbnail_url}
              alt={resource.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-secondary/20">
              <Icon className="h-12 w-12 text-primary/50" />
            </div>
          )}
          
          {/* Play button for video/audio */}
          {(resource.content_type === "video" || resource.content_type === "audio") && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity">
              <div className="w-14 h-14 rounded-full bg-primary flex items-center justify-center">
                <Play className="h-6 w-6 text-primary-foreground fill-current" />
              </div>
            </div>
          )}

          {/* Type badge */}
          <Badge className="absolute top-3 left-3 gap-1 capitalize" variant="secondary">
            <Icon className="h-3 w-3" />
            {resource.content_type}
          </Badge>

          {/* Duration */}
          {resource.duration_minutes && (
            <div className="absolute bottom-3 right-3 flex items-center gap-1 bg-black/70 text-white px-2 py-1 rounded text-xs">
              <Clock className="h-3 w-3" />
              {resource.duration_minutes} min
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-4">
          <h3 className="font-semibold line-clamp-2 mb-2 group-hover:text-primary transition-colors">
            {resource.title}
          </h3>
          {resource.description && (
            <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
              {resource.description}
            </p>
          )}
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <div className="flex items-center gap-3">
              {resource.category && (
                <Badge variant="outline" className="capitalize">
                  {resource.category}
                </Badge>
              )}
              <span className="flex items-center gap-1">
                <Heart className="h-3 w-3" />
                {resource.likes_count || 0}
              </span>
              <span className="flex items-center gap-1">
                <MessageCircle className="h-3 w-3" />
                {resource.comments_count || 0}
              </span>
            </div>
            {resource.published_at && (
              <span>
                {formatDistanceToNow(parseISO(resource.published_at), { addSuffix: true })}
              </span>
            )}
          </div>
        </div>
      </motion.div>
    );
  };

  return (
    <MainLayout>
      <div className="min-h-screen bg-background">
        {/* Hero Header */}
        <section className="relative py-24 overflow-hidden">
          <div className="absolute inset-0">
            <img 
              src={testimonyMoment} 
              alt="Testimony moment" 
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-background/90 via-background/70 to-background" />
          </div>

          {/* Animated Orbs */}
          <motion.div
            className="absolute top-20 left-20 w-64 h-64 rounded-full bg-secondary/20 blur-[80px]"
            animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
            transition={{ duration: 8, repeat: Infinity }}
          />
          <motion.div
            className="absolute bottom-20 right-20 w-48 h-48 rounded-full bg-accent/20 blur-[60px]"
            animate={{ scale: [1.2, 1, 1.2], opacity: [0.4, 0.2, 0.4] }}
            transition={{ duration: 10, repeat: Infinity }}
          />

          <div className="container mx-auto px-4 relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center max-w-3xl mx-auto"
            >
              <motion.span 
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card text-primary text-sm font-semibold mb-6"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring" }}
              >
                <Sparkles className="h-4 w-4" />
                Content Hub
              </motion.span>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold mb-6">
                Discovery <span className="gradient-text">Feed</span>
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
                Articles, videos, sermons, newsletters, and community stories — all in one place
              </p>
            </motion.div>
          </div>
        </section>

        <div className="container mx-auto px-4 py-8">
          {/* Content Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-8">
            <TabsList className="flex flex-wrap justify-center gap-2 h-auto p-2 bg-muted/50 rounded-2xl">
              {CONTENT_TABS.map((tab) => (
                <TabsTrigger
                  key={tab.value}
                  value={tab.value}
                  className="rounded-xl gap-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                >
                  <tab.icon className="h-4 w-4" />
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          {/* Featured Section */}
          {activeTab === "all" && featuredResources.length > 0 && (
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-12"
            >
              <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                Featured Content
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {featuredResources.slice(0, 3).map((resource) => (
                  <ResourceCard key={resource.id} resource={resource} />
                ))}
              </div>
            </motion.section>
          )}

          {/* Main Content */}
          {activeTab !== "community" && (
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-12"
            >
              {activeTab !== "all" && (
                <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                  {(() => {
                    const tab = CONTENT_TABS.find((t) => t.value === activeTab);
                    const Icon = tab?.icon || FileText;
                    return (
                      <>
                        <Icon className="h-5 w-5 text-primary" />
                        {tab?.label}
                      </>
                    );
                  })()}
                </h2>
              )}

              {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[1, 2, 3, 4, 5, 6].map((i) => (
                    <div key={i} className="aspect-video rounded-2xl glass-card animate-pulse" />
                  ))}
                </div>
              ) : filteredResources.length === 0 ? (
                <motion.div 
                  className="text-center py-16 glass-card rounded-3xl"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <div className="w-20 h-20 rounded-full glass-card mx-auto mb-6 flex items-center justify-center">
                    <FileText className="h-10 w-10 text-muted-foreground" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">No content yet</h3>
                  <p className="text-muted-foreground">Check back soon for new content!</p>
                </motion.div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {(activeTab === "all" ? filteredResources : filteredResources).map((resource) => (
                    <ResourceCard key={resource.id} resource={resource} />
                  ))}
                </div>
              )}
            </motion.section>
          )}

          {/* Community Posts Section */}
          {(activeTab === "all" || activeTab === "community") && (
            <section className="max-w-2xl mx-auto">
              <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                Community Posts
              </h2>

              {/* Create Post */}
              {user ? (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="glass-card-strong rounded-3xl p-6 mb-8"
                >
                  <div className="flex gap-4">
                    <Avatar className="w-12 h-12">
                      <AvatarImage src="" />
                      <AvatarFallback className="bg-gradient-to-br from-primary to-secondary text-primary-foreground">
                        {getInitials(user.user_metadata?.full_name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-grow">
                      {/* Post Type Chips */}
                      <div className="flex flex-wrap gap-1.5 mb-3">
                        {POST_TYPES.map((pt) => {
                          const Icon = pt.icon;
                          const isActive = newPostType === pt.value;
                          return (
                            <button
                              key={pt.value}
                              onClick={() => setNewPostType(pt.value)}
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                                isActive
                                  ? "bg-primary text-primary-foreground"
                                  : "bg-muted text-muted-foreground hover:bg-muted/80"
                              }`}
                            >
                              <Icon className="h-3 w-3" />
                              {pt.label}
                            </button>
                          );
                        })}
                      </div>

                      {/* Community Selector */}
                      {userCommunities.length > 0 && (
                        <div className="mb-3">
                          <Select value={newPostCommunityId} onValueChange={setNewPostCommunityId}>
                            <SelectTrigger className="h-8 rounded-xl text-xs bg-muted/50 border-border/30 w-auto max-w-[250px]">
                              <SelectValue placeholder="Post to a community (optional)" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="none">No community</SelectItem>
                              {userCommunities.map((c) => (
                                <SelectItem key={c.id} value={c.id}>
                                  {c.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      )}

                      <Textarea
                        placeholder="Share something with the community..."
                        value={newPost}
                        onChange={(e) => setNewPost(e.target.value)}
                        className="min-h-[100px] border-0 bg-transparent resize-none focus-visible:ring-0 p-0 text-lg"
                      />
                      <div className="flex items-center justify-between pt-4 border-t border-border/30">
                        <div className="flex gap-2">
                          <Button variant="ghost" size="sm" className="text-muted-foreground rounded-full hover:bg-primary/10">
                            <ImageIcon className="h-5 w-5" />
                          </Button>
                          <Button variant="ghost" size="sm" className="text-muted-foreground rounded-full hover:bg-primary/10">
                            <Smile className="h-5 w-5" />
                          </Button>
                        </div>
                        <Button
                          onClick={handlePost}
                          disabled={!newPost.trim() || posting}
                          className="rounded-full glow-lime"
                        >
                          <Send className="h-4 w-4 mr-2" />
                          Post
                        </Button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div 
                  className="glass-card-strong rounded-3xl p-8 mb-8 text-center"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <div className="w-16 h-16 rounded-full glass-card mx-auto mb-4 flex items-center justify-center">
                    <MessageCircle className="h-8 w-8 text-primary" />
                  </div>
                  <p className="text-muted-foreground mb-4">Sign in to share with the community</p>
                  <Button asChild className="rounded-full glow-lime">
                    <a href="/auth">Sign In</a>
                  </Button>
                </motion.div>
              )}

              {/* Branch Filter */}
              <motion.div 
                className="mb-6"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <Filter className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium">Filter by Branch</span>
                </div>
                <Select value={branchFilter} onValueChange={setBranchFilter}>
                  <SelectTrigger className="rounded-xl glass-card">
                    <SelectValue placeholder="All branches" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Branches</SelectItem>
                    {allBranches.map((branch) => (
                      <SelectItem key={branch.id} value={branch.id}>
                        {branch.name} {userBranch?.id === branch.id && "(Your Branch)"}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </motion.div>

              {/* Posts */}
              {loading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-48 rounded-3xl glass-card animate-pulse" />
                  ))}
                </div>
              ) : filteredPosts.length === 0 ? (
                <motion.div 
                  className="text-center py-16 glass-card rounded-3xl"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <div className="w-20 h-20 rounded-full glass-card mx-auto mb-6 flex items-center justify-center">
                    <MessageCircle className="h-10 w-10 text-muted-foreground" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">No posts yet</h3>
                  <p className="text-muted-foreground">Be the first to share something!</p>
                </motion.div>
              ) : (
                <AnimatePresence>
                  <div className="space-y-4">
                    {filteredPosts.map((post, index) => {
                      const isLiked = likedPosts.includes(post.id);

                      return (
                        <motion.div
                          key={post.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -20 }}
                          transition={{ delay: index * 0.05 }}
                          className="glass-card-strong rounded-3xl p-6 hover-lift"
                        >
                          {/* Post Header */}
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center gap-3">
                              <Avatar className="w-12 h-12">
                                <AvatarImage src={post.profiles?.avatar_url || ""} />
                                <AvatarFallback className="bg-gradient-to-br from-primary to-secondary text-primary-foreground">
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
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="text-sm text-muted-foreground">
                                    {formatDistanceToNow(parseISO(post.created_at!), {
                                      addSuffix: true,
                                    })}
                                  </span>
                                  {post.community_name && (
                                    <Badge variant="outline" className="text-[10px] rounded-full bg-secondary/10 text-secondary-foreground border-secondary/20">
                                      <Users className="h-2.5 w-2.5 mr-1" />
                                      {post.community_name}
                                    </Badge>
                                  )}
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              {post.post_type && post.post_type !== "general" && (
                                <Badge
                                  variant="outline"
                                  className={`rounded-full ${getPostTypeColor(post.post_type)}`}
                                >
                                  {post.post_type}
                                </Badge>
                              )}
                              <Button variant="ghost" size="sm" className="rounded-full">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>

                          {/* Post Content */}
                          <p className="text-foreground whitespace-pre-wrap mb-4 text-lg leading-relaxed">
                            {post.content}
                          </p>

                          {post.image_url && (
                            <div className="rounded-2xl overflow-hidden mb-4">
                              <img
                                src={post.image_url}
                                alt="Post image"
                                className="w-full"
                              />
                            </div>
                          )}

                          {/* Post Actions */}
                          <div className="flex items-center gap-6 pt-4 border-t border-border/30">
                            <motion.button
                              onClick={() => handleLike(post.id)}
                              className={`flex items-center gap-2 text-sm transition-colors ${
                                isLiked
                                  ? "text-accent"
                                  : "text-muted-foreground hover:text-foreground"
                              }`}
                              whileTap={{ scale: 0.9 }}
                            >
                              <Heart
                                className={`h-5 w-5 ${isLiked ? "fill-current" : ""}`}
                              />
                              {post.likes_count || 0}
                            </motion.button>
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
            </section>
          )}
        </div>
      </div>
    </MainLayout>
  );
};

export default Feed;
