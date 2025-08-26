import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Clock, 
  Plus, 
  Camera, 
  FileText, 
  Heart,
  Gift,
  Calendar,
  Lock,
  Unlock,
  Sparkles,
  Timer
} from "lucide-react";
import { format, differenceInDays, isFuture, isPast } from "date-fns";

interface TimeCapsule {
  id: string;
  title: string;
  content: string;
  createdAt: Date;
  openDate: Date;
  isOpened: boolean;
  media?: string[];
  tags?: string[];
}

export default function TimeCapsules() {
  const [capsules, setCapsules] = useState<TimeCapsule[]>([
    {
      id: '1',
      title: 'Letter to Future Me - New Year',
      content: 'Dear Future Self, as I write this on New Year\'s Day, I\'m filled with hope and ambition. I wonder what you\'ve accomplished by now...',
      createdAt: new Date('2024-01-01'),
      openDate: new Date('2025-01-01'),
      isOpened: false,
      tags: ['reflection', 'goals']
    },
    {
      id: '2',
      title: 'Summer Memories',
      content: 'What an incredible summer this has been! The beach trips, late night conversations with friends, and that feeling of endless possibility...',
      createdAt: new Date('2024-08-15'),
      openDate: new Date('2024-11-15'),
      isOpened: true,
      tags: ['memories', 'summer']
    },
    {
      id: '3',
      title: 'Career Milestone Reflection',
      content: 'Today I got promoted to Senior Developer. I want to remember how this feels - the pride, the imposter syndrome, the excitement...',
      createdAt: new Date('2024-06-10'),
      openDate: new Date('2025-06-10'),
      isOpened: false,
      tags: ['career', 'milestone']
    }
  ]);

  const [isCreating, setIsCreating] = useState(false);
  const [newCapsule, setNewCapsule] = useState({
    title: '',
    content: '',
    openDate: '',
    tags: [] as string[]
  });

  const handleCreateCapsule = () => {
    if (newCapsule.title && newCapsule.content && newCapsule.openDate) {
      const capsule: TimeCapsule = {
        id: Date.now().toString(),
        title: newCapsule.title,
        content: newCapsule.content,
        createdAt: new Date(),
        openDate: new Date(newCapsule.openDate),
        isOpened: false,
        tags: newCapsule.tags
      };
      
      setCapsules(prev => [capsule, ...prev]);
      setNewCapsule({ title: '', content: '', openDate: '', tags: [] });
      setIsCreating(false);
    }
  };

  const handleOpenCapsule = (capsuleId: string) => {
    setCapsules(prev => 
      prev.map(capsule => 
        capsule.id === capsuleId 
          ? { ...capsule, isOpened: true }
          : capsule
      )
    );
  };

  const getDaysUntilOpen = (openDate: Date) => {
    return differenceInDays(openDate, new Date());
  };

  const canOpenCapsule = (openDate: Date) => {
    return isPast(openDate) || format(new Date(), 'yyyy-MM-dd') === format(openDate, 'yyyy-MM-dd');
  };

  const sealedCapsules = capsules.filter(c => !c.isOpened);
  const openedCapsules = capsules.filter(c => c.isOpened);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-indigo-900">
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-light text-white mb-4">Time Capsules</h1>
          <p className="text-xl text-slate-300 font-light">
            Messages to your future self
          </p>
          <div className="mt-6 flex justify-center space-x-8">
            <div className="text-center">
              <div className="text-3xl font-light text-white">{sealedCapsules.length}</div>
              <div className="text-sm text-slate-400 uppercase tracking-wider">Sealed</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-light text-white">{openedCapsules.length}</div>
              <div className="text-sm text-slate-400 uppercase tracking-wider">Opened</div>
            </div>
          </div>
        </motion.div>

        {/* Create New Capsule */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-12"
        >
          <Card className="bg-white/5 backdrop-blur-md border-white/10">
            <CardHeader>
              <CardTitle className="text-white flex items-center space-x-2">
                <Gift className="h-5 w-5 text-purple-400" />
                <span>Create Time Capsule</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {!isCreating ? (
                <div className="text-center py-8">
                  <Clock className="h-16 w-16 text-slate-400 mx-auto mb-4" />
                  <p className="text-slate-300 mb-6 leading-relaxed">
                    Seal your thoughts, feelings, and memories to be opened in the future.
                    Create a letter to your future self that you'll treasure when the time comes.
                  </p>
                  <Button 
                    onClick={() => setIsCreating(true)}
                    className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white"
                    data-testid="button-create-capsule"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Create Time Capsule
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  <Input
                    placeholder="Give your capsule a meaningful title..."
                    value={newCapsule.title}
                    onChange={(e) => setNewCapsule(prev => ({ ...prev, title: e.target.value }))}
                    className="bg-white/5 border-white/20 text-white placeholder-slate-400 focus:bg-white/10"
                    data-testid="input-capsule-title"
                  />
                  
                  <Textarea
                    placeholder="Write your message to the future... What do you want to remember? What are your hopes, dreams, fears, or current thoughts?"
                    value={newCapsule.content}
                    onChange={(e) => setNewCapsule(prev => ({ ...prev, content: e.target.value }))}
                    className="min-h-[150px] bg-white/5 border-white/20 text-white placeholder-slate-400 resize-none focus:bg-white/10"
                    data-testid="input-capsule-content"
                  />
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-slate-300 mb-2 block">
                        When should this open?
                      </label>
                      <Input
                        type="date"
                        value={newCapsule.openDate}
                        onChange={(e) => setNewCapsule(prev => ({ ...prev, openDate: e.target.value }))}
                        className="bg-white/5 border-white/20 text-white focus:bg-white/10"
                        min={format(new Date(Date.now() + 24 * 60 * 60 * 1000), 'yyyy-MM-dd')}
                        data-testid="input-open-date"
                      />
                    </div>
                    <div className="flex items-center space-x-2 pt-6">
                      <Button variant="ghost" size="sm" className="text-slate-300 hover:text-white">
                        <Camera className="h-4 w-4 mr-2" />
                        Add Photo
                      </Button>
                      <Button variant="ghost" size="sm" className="text-slate-300 hover:text-white">
                        <FileText className="h-4 w-4 mr-2" />
                        Attach File
                      </Button>
                    </div>
                  </div>

                  <div className="flex items-center justify-end space-x-3 pt-4 border-t border-white/10">
                    <Button 
                      variant="ghost" 
                      onClick={() => {
                        setIsCreating(false);
                        setNewCapsule({ title: '', content: '', openDate: '', tags: [] });
                      }}
                      className="text-slate-300 hover:text-white"
                      data-testid="button-cancel-capsule"
                    >
                      Cancel
                    </Button>
                    <Button 
                      onClick={handleCreateCapsule}
                      disabled={!newCapsule.title || !newCapsule.content || !newCapsule.openDate}
                      className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white"
                      data-testid="button-seal-capsule"
                    >
                      <Lock className="h-4 w-4 mr-2" />
                      Seal Capsule
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Sealed Capsules */}
        {sealedCapsules.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mb-12"
          >
            <h2 className="text-2xl font-light text-white mb-6 flex items-center space-x-3">
              <Lock className="h-6 w-6 text-purple-400" />
              <span>Sealed Capsules</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {sealedCapsules.map((capsule, index) => {
                const daysUntil = getDaysUntilOpen(capsule.openDate);
                const canOpen = canOpenCapsule(capsule.openDate);
                
                return (
                  <motion.div
                    key={capsule.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    data-testid={`sealed-capsule-${capsule.id}`}
                  >
                    <Card className="bg-white/5 backdrop-blur-md border-white/10 hover:bg-white/10 transition-all duration-300 h-full">
                      <CardContent className="p-6 flex flex-col h-full">
                        <div className="flex items-center justify-between mb-4">
                          <Badge 
                            variant="outline" 
                            className={canOpen 
                              ? "bg-green-500/20 text-green-300 border-green-400/30"
                              : "bg-purple-500/20 text-purple-300 border-purple-400/30"
                            }
                          >
                            {canOpen ? 'Ready to Open' : 'Sealed'}
                          </Badge>
                          <Lock className="h-4 w-4 text-slate-400" />
                        </div>

                        <h3 className="text-white font-medium mb-3 line-clamp-2">
                          {capsule.title}
                        </h3>

                        <div className="flex-1 space-y-3 text-sm text-slate-400">
                          <div className="flex items-center space-x-2">
                            <Calendar className="h-4 w-4" />
                            <span>Created {format(capsule.createdAt, 'MMM d, yyyy')}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Timer className="h-4 w-4" />
                            <span>Opens {format(capsule.openDate, 'MMM d, yyyy')}</span>
                          </div>
                          <div className="text-center py-4">
                            {canOpen ? (
                              <div className="text-green-300 font-medium">
                                ✨ Ready to open!
                              </div>
                            ) : daysUntil > 0 ? (
                              <div className="text-purple-300">
                                {daysUntil} days remaining
                              </div>
                            ) : (
                              <div className="text-orange-300">
                                Opens today!
                              </div>
                            )}
                          </div>
                        </div>

                        {capsule.tags && capsule.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1 mb-4">
                            {capsule.tags.map((tag, i) => (
                              <Badge key={i} variant="outline" className="text-xs bg-white/5 text-slate-400 border-white/20">
                                #{tag}
                              </Badge>
                            ))}
                          </div>
                        )}

                        <Button
                          onClick={() => handleOpenCapsule(capsule.id)}
                          disabled={!canOpen}
                          className={`w-full ${
                            canOpen 
                              ? "bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                              : "bg-slate-600 cursor-not-allowed"
                          } text-white`}
                          data-testid={`button-open-capsule-${capsule.id}`}
                        >
                          {canOpen ? (
                            <>
                              <Unlock className="h-4 w-4 mr-2" />
                              Open Capsule
                            </>
                          ) : (
                            <>
                              <Lock className="h-4 w-4 mr-2" />
                              Sealed Until {format(capsule.openDate, 'MMM d')}
                            </>
                          )}
                        </Button>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* Opened Capsules */}
        {openedCapsules.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <h2 className="text-2xl font-light text-white mb-6 flex items-center space-x-3">
              <Unlock className="h-6 w-6 text-green-400" />
              <span>Opened Capsules</span>
            </h2>
            <div className="space-y-6">
              {openedCapsules.map((capsule, index) => (
                <motion.div
                  key={capsule.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  data-testid={`opened-capsule-${capsule.id}`}
                >
                  <Card className="bg-white/5 backdrop-blur-md border-white/10">
                    <CardContent className="p-8">
                      <div className="flex items-center justify-between mb-6">
                        <h3 className="text-2xl font-light text-white">{capsule.title}</h3>
                        <Badge variant="outline" className="bg-green-500/20 text-green-300 border-green-400/30">
                          Opened
                        </Badge>
                      </div>

                      <div className="prose prose-invert max-w-none mb-6">
                        <p className="text-slate-300 leading-relaxed whitespace-pre-wrap">
                          {capsule.content}
                        </p>
                      </div>

                      <div className="flex items-center justify-between text-sm text-slate-400 pt-4 border-t border-white/10">
                        <div className="flex items-center space-x-4">
                          <div className="flex items-center space-x-1">
                            <Calendar className="h-4 w-4" />
                            <span>Created {format(capsule.createdAt, 'MMM d, yyyy')}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Unlock className="h-4 w-4" />
                            <span>Opened {format(capsule.openDate, 'MMM d, yyyy')}</span>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Heart className="h-4 w-4 text-red-400" />
                          <span className="text-slate-300">Treasured Memory</span>
                        </div>
                      </div>

                      {capsule.tags && capsule.tags.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-4">
                          {capsule.tags.map((tag, i) => (
                            <Badge key={i} variant="outline" className="bg-white/5 text-slate-400 border-white/20">
                              #{tag}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Empty State */}
        {capsules.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-16"
          >
            <Card className="bg-white/5 backdrop-blur-md border-white/10">
              <CardContent className="p-12">
                <Clock className="h-20 w-20 text-slate-400 mx-auto mb-6" />
                <h3 className="text-2xl font-light text-white mb-4">Your Time Capsule Collection</h3>
                <p className="text-slate-400 leading-relaxed max-w-2xl mx-auto">
                  Time capsules are messages to your future self - letters filled with your current thoughts, 
                  dreams, fears, and memories. Seal them with a future opening date and rediscover 
                  your past self when the time comes.
                </p>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </main>
    </div>
  );
}