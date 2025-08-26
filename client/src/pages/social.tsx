import { useState, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Masonry } from "@/components/ui/masonry";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { 
  Camera, 
  Heart, 
  MessageCircle, 
  Share, 
  Plus,
  Image as ImageIcon,
  MapPin,
  Clock,
  Smile,
  Grid
} from "lucide-react";
import { User } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface SocialPost {
  id: string;
  content: string;
  imageUrl?: string;
  location?: string;
  mood?: string;
  createdAt: Date;
  likes: number;
  comments: number;
  isLiked: boolean;
}

export default function Social() {
  const [newPost, setNewPost] = useState("");
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [selectedMood, setSelectedMood] = useState<string>("");
  const [location, setLocation] = useState<string>("");
  const [isCreating, setIsCreating] = useState(false);
  const [viewMode, setViewMode] = useState<"timeline" | "gallery">("timeline");
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: user } = useQuery<User>({
    queryKey: ["/api/user"],
  });

  const { data: posts, isLoading } = useQuery<SocialPost[]>({
    queryKey: ["/api/social-posts"],
  });

  const createPostMutation = useMutation({
    mutationFn: async (postData: { content: string; imageUrl?: string; location?: string; mood?: string }) => {
      const res = await apiRequest("POST", "/api/social-posts", postData);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/social-posts"] });
      setNewPost("");
      setSelectedImage(null);
      setSelectedMood("");
      setLocation("");
      setIsCreating(false);
    },
  });

  const likePostMutation = useMutation({
    mutationFn: async (postId: string) => {
      const res = await apiRequest("POST", `/api/social-posts/${postId}/like`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/social-posts"] });
    },
  });

  const moods = [
    { emoji: "😊", label: "Feliz" },
    { emoji: "😌", label: "Calmo" },
    { emoji: "🤩", label: "Animado" },
    { emoji: "🥰", label: "Grato" },
    { emoji: "💪", label: "Motivado" },
    { emoji: "🤔", label: "Reflexivo" },
    { emoji: "😴", label: "Cansado" },
    { emoji: "🎉", label: "Celebrando" }
  ];

  const handleCreatePost = () => {
    if (newPost.trim()) {
      // In a real app, you would upload the image first and get a URL
      createPostMutation.mutate({
        content: newPost.trim(),
        imageUrl: selectedImage ? URL.createObjectURL(selectedImage) : undefined,
        location: location || undefined,
        mood: selectedMood || undefined,
      });
    }
  };

  const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedImage(file);
    }
  };

  const handleLike = (postId: string) => {
    likePostMutation.mutate(postId);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"
          />
          <div className="text-muted-foreground">Carregando posts...</div>
        </div>
      </div>
    );
  }

  // Create masonry items for gallery view
  const masonryItems = posts?.filter(post => post.imageUrl).map((post, index) => ({
    id: post.id,
    img: post.imageUrl!,
    height: 200 + (index % 4) * 80,
    overlay: (
      <div className="absolute inset-0 bg-black/50 opacity-0 hover:opacity-100 transition-opacity flex items-end p-4">
        <div className="text-white">
          <p className="text-sm font-medium">{post.content.slice(0, 50)}...</p>
          <div className="flex items-center space-x-4 mt-2 text-xs">
            <span className="flex items-center space-x-1">
              <Heart className="h-3 w-3" />
              <span>{post.likes}</span>
            </span>
            <span className="flex items-center space-x-1">
              <MessageCircle className="h-3 w-3" />
              <span>{post.comments}</span>
            </span>
          </div>
        </div>
      </div>
    )
  })) || [];

  return (
    <div className="min-h-screen">
      <main className={`mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 ${viewMode === "gallery" ? "max-w-6xl" : "max-w-2xl"}`}>
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Sua Jornada
          </h1>
          <p className="text-white/70">
            Compartilhe seus momentos e conquistas pessoais
          </p>
          
          {/* View Mode Toggle */}
          <div className="flex justify-center mt-4">
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-1 flex">
              <Button
                variant={viewMode === "timeline" ? "default" : "ghost"}
                size="sm"
                onClick={() => setViewMode("timeline")}
                className={viewMode === "timeline" ? "bg-white text-black" : "text-white hover:bg-white/20"}
              >
                Timeline
              </Button>
              <Button
                variant={viewMode === "gallery" ? "default" : "ghost"}
                size="sm"
                onClick={() => setViewMode("gallery")}
                className={viewMode === "gallery" ? "bg-white text-black" : "text-white hover:bg-white/20"}
              >
                <Grid className="h-4 w-4 mr-2" />
                Galeria
              </Button>
            </div>
          </div>
        </motion.div>

        {/* Create Post */}
        <Card className="mb-8">
          <CardHeader>
            <div className="flex items-center space-x-3">
              <Avatar className="h-10 w-10">
                <AvatarFallback className="bg-blue-600 text-white">
                  {user?.name?.charAt(0).toUpperCase() || "U"}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <p className="font-medium text-foreground">{user?.name || "Usuário"}</p>
                <p className="text-sm text-muted-foreground">Compartilhe algo...</p>
              </div>
              <Button
                onClick={() => setIsCreating(!isCreating)}
                size="sm"
                data-testid="button-create-post"
              >
                <Plus className="h-4 w-4 mr-2" />
                Novo Post
              </Button>
            </div>
          </CardHeader>

          <AnimatePresence>
            {isCreating && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
              >
                <CardContent className="space-y-4">
                  <Textarea
                    placeholder="O que você quer compartilhar sobre sua jornada hoje?"
                    value={newPost}
                    onChange={(e) => setNewPost(e.target.value)}
                    className="min-h-[100px] resize-none"
                    data-testid="input-new-post"
                  />

                  {selectedImage && (
                    <div className="relative">
                      <img 
                        src={URL.createObjectURL(selectedImage)} 
                        alt="Preview" 
                        className="w-full h-48 object-cover rounded-lg"
                      />
                      <Button
                        variant="secondary"
                        size="sm"
                        className="absolute top-2 right-2"
                        onClick={() => setSelectedImage(null)}
                      >
                        Remover
                      </Button>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => fileInputRef.current?.click()}
                      data-testid="button-add-image"
                    >
                      <ImageIcon className="h-4 w-4 mr-2" />
                      Foto
                    </Button>
                    
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setLocation(location ? "" : "Casa")}
                    >
                      <MapPin className="h-4 w-4 mr-2" />
                      {location || "Local"}
                    </Button>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-foreground mb-2 block">
                      Como você está se sentindo?
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {moods.map((mood) => (
                        <Button
                          key={mood.label}
                          variant={selectedMood === mood.label ? "default" : "outline"}
                          size="sm"
                          onClick={() => setSelectedMood(selectedMood === mood.label ? "" : mood.label)}
                          className="text-sm"
                        >
                          <span className="mr-1">{mood.emoji}</span>
                          {mood.label}
                        </Button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-end space-x-3 pt-4 border-t">
                    <Button 
                      variant="ghost"
                      onClick={() => setIsCreating(false)}
                    >
                      Cancelar
                    </Button>
                    <Button 
                      onClick={handleCreatePost}
                      disabled={!newPost.trim() || createPostMutation.isPending}
                      className="bg-blue-600 hover:bg-blue-700 text-white"
                      data-testid="button-publish-post"
                    >
                      {createPostMutation.isPending ? "Publicando..." : "Publicar"}
                    </Button>
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageSelect}
                    className="hidden"
                  />
                </CardContent>
              </motion.div>
            )}
          </AnimatePresence>
        </Card>

        {/* Content */}
        {viewMode === "gallery" ? (
          /* Gallery View - Masonry Layout */
          <div>
            {masonryItems.length > 0 ? (
              <Masonry
                items={masonryItems}
                animateFrom="bottom"
                scaleOnHover={true}
                blurToFocus={true}
                colorShiftOnHover={true}
                className="mb-8"
              />
            ) : (
              <Card className="bg-white/5 border-white/20">
                <CardContent className="p-12 text-center">
                  <Camera className="h-16 w-16 text-white/50 mx-auto mb-6" />
                  <h3 className="text-lg font-medium text-white mb-3">
                    Nenhuma foto ainda
                  </h3>
                  <p className="text-white/70 leading-relaxed max-w-md mx-auto">
                    Comece adicionando fotos aos seus posts para ver sua galeria visual.
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        ) : (
          /* Timeline View - Traditional Posts */
          <div className="space-y-6">
            {!posts || posts.length === 0 ? (
              <Card className="bg-white/5 border-white/20">
                <CardContent className="p-12 text-center">
                  <Camera className="h-16 w-16 text-white/50 mx-auto mb-6" />
                  <h3 className="text-lg font-medium text-white mb-3">
                    Sua jornada começa aqui
                  </h3>
                  <p className="text-white/70 leading-relaxed max-w-md mx-auto">
                    Comece compartilhando seus primeiros momentos, conquistas e reflexões pessoais.
                  </p>
                </CardContent>
              </Card>
            ) : (
              posts.map((post, index) => (
                <motion.div
                  key={post.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  data-testid={`post-${post.id}`}
                >
                  <Card className="bg-white/5 border-white/20 hover:bg-white/10 transition-colors duration-200">
                    <CardContent className="p-6">
                      <div className="flex items-start space-x-3 mb-4">
                        <Avatar className="h-10 w-10">
                          <AvatarFallback className="bg-blue-600 text-white">
                            {user?.name?.charAt(0).toUpperCase() || "U"}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="flex items-center space-x-2">
                            <p className="font-medium text-white">{user?.name || "Usuário"}</p>
                            {post.mood && (
                              <Badge variant="secondary" className="text-xs bg-white/20 text-white">
                                <Smile className="h-3 w-3 mr-1" />
                                {post.mood}
                              </Badge>
                            )}
                          </div>
                          <div className="flex items-center space-x-2 text-sm text-white/70">
                            <Clock className="h-3 w-3" />
                            <span>{format(new Date(post.createdAt), "PPP 'às' HH:mm", { locale: ptBR })}</span>
                            {post.location && (
                              <>
                                <span>•</span>
                                <MapPin className="h-3 w-3" />
                                <span>{post.location}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="mb-4">
                        <p className="text-white leading-relaxed whitespace-pre-wrap">
                          {post.content}
                        </p>
                      </div>

                      {post.imageUrl && (
                        <div className="mb-4">
                          <img 
                            src={post.imageUrl} 
                            alt="Post content" 
                            className="w-full rounded-lg shadow-sm"
                          />
                        </div>
                      )}

                      <div className="flex items-center justify-between pt-4 border-t border-white/20">
                        <div className="flex items-center space-x-4">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleLike(post.id)}
                            className={`${post.isLiked ? 'text-red-400' : 'text-white/70'} hover:text-red-400`}
                            data-testid={`button-like-${post.id}`}
                          >
                            <Heart className={`h-4 w-4 mr-1 ${post.isLiked ? 'fill-current' : ''}`} />
                            {post.likes}
                          </Button>
                          
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-white/70 hover:text-white"
                          >
                            <MessageCircle className="h-4 w-4 mr-1" />
                            {post.comments}
                          </Button>
                        </div>
                        
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-white/70 hover:text-white"
                        >
                          <Share className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))
            )}
          </div>
        )}
      </main>
    </div>
  );
}