import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { User, LifeArea } from "@shared/schema";
import { Stars, Sparkles, Heart, Briefcase, Users, Brain, Target, Flame } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export default function Constellation() {
  const { data: user, isLoading: userLoading } = useQuery<User>({
    queryKey: ["/api/user"],
  });

  const { data: lifeAreas, isLoading: lifeAreasLoading } = useQuery<LifeArea[]>({
    queryKey: ["/api/life-areas"],
  });

  if (userLoading || lifeAreasLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-indigo-900 flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="w-16 h-16 border-4 border-purple-400 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-indigo-900 flex items-center justify-center">
        <div className="text-center text-white">
          <h1 className="text-3xl font-light mb-4">Welcome to Legado</h1>
          <p className="text-slate-300">Your personal archaeology awaits...</p>
        </div>
      </div>
    );
  }

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case "heart":
        return <Heart className="h-6 w-6" />;
      case "briefcase":
        return <Briefcase className="h-6 w-6" />;
      case "users":
        return <Users className="h-6 w-6" />;
      case "brain":
        return <Brain className="h-6 w-6" />;
      default:
        return <Target className="h-6 w-6" />;
    }
  };

  const getLifeAreaPosition = (index: number, total: number) => {
    const angle = (index / total) * 2 * Math.PI - Math.PI / 2;
    const radius = 180;
    return {
      x: Math.cos(angle) * radius,
      y: Math.sin(angle) * radius,
    };
  };

  const overallScore = lifeAreas && lifeAreas.length > 0 
    ? Math.round(lifeAreas.reduce((sum, area) => sum + (area.score || 0), 0) / lifeAreas.length)
    : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-indigo-900 relative overflow-hidden">
      {/* Animated background stars */}
      {[...Array(50)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 bg-white rounded-full opacity-60"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
          }}
          animate={{
            opacity: [0.3, 1, 0.3],
            scale: [1, 1.2, 1],
          }}
          transition={{
            duration: 2 + Math.random() * 3,
            repeat: Infinity,
            delay: Math.random() * 2,
          }}
        />
      ))}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 relative z-10">
        {/* Greeting Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-light text-white mb-4">
            {getGreeting()}, <span className="font-medium bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">{user.name}</span>
          </h1>
          <p className="text-xl text-slate-300 font-light">
            Your energy flows through the constellation
          </p>
        </motion.div>

        {/* Constellation View */}
        <div className="flex items-center justify-center min-h-[600px] relative">
          {/* Central Avatar */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.8, type: "spring" }}
            className="absolute z-20"
          >
            <div className="w-24 h-24 bg-gradient-to-br from-purple-500 via-pink-500 to-indigo-500 rounded-full flex items-center justify-center shadow-2xl border-4 border-white/20">
              <span className="text-3xl font-light text-white">
                {user.name.charAt(0).toUpperCase()}
              </span>
            </div>
          </motion.div>

          {/* Life Area Stars */}
          {lifeAreas?.map((area, index) => {
            const position = getLifeAreaPosition(index, lifeAreas.length);
            const score = area.score || 0;
            const size = Math.max(16, (score / 100) * 32 + 16);
            
            return (
              <motion.div
                key={area.id}
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ 
                  duration: 0.8, 
                  delay: index * 0.2,
                  type: "spring" 
                }}
                className="absolute cursor-pointer group"
                style={{
                  transform: `translate(${position.x}px, ${position.y}px)`,
                }}
                whileHover={{ scale: 1.1 }}
                data-testid={`star-${area.name.toLowerCase()}`}
              >
                {/* Connecting line to center */}
                <motion.div
                  className="absolute bg-gradient-to-r from-transparent via-purple-400/30 to-transparent h-px"
                  style={{
                    width: Math.sqrt(position.x ** 2 + position.y ** 2),
                    transform: `rotate(${Math.atan2(position.y, position.x)}rad)`,
                    transformOrigin: 'left center',
                    left: -position.x,
                    top: '50%',
                  }}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 1, delay: index * 0.1 }}
                />
                
                {/* Star */}
                <div 
                  className="bg-gradient-to-br from-white via-purple-200 to-indigo-300 rounded-full flex items-center justify-center shadow-xl border-2 border-white/30 text-purple-900"
                  style={{ width: size, height: size }}
                >
                  {getIcon(area.icon)}
                </div>
                
                {/* Tooltip */}
                <div className="absolute bottom-full mb-3 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <Card className="bg-white/10 backdrop-blur-md border-white/20">
                    <CardContent className="px-3 py-2 text-center">
                      <p className="text-white font-medium text-sm">{area.name}</p>
                      <p className="text-purple-200 text-xs">{score}% Energy</p>
                    </CardContent>
                  </Card>
                </div>

                {/* Pulsing effect for high scores */}
                {score > 80 && (
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-br from-purple-400/50 to-pink-400/50 rounded-full"
                    animate={{
                      scale: [1, 1.3, 1],
                      opacity: [0.5, 0, 0.5],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  />
                )}

                {/* Achievement satellites */}
                {area.activeGoals > 0 && (
                  <motion.div
                    className="absolute w-3 h-3 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full shadow-lg"
                    style={{
                      top: -6,
                      right: -6,
                    }}
                    animate={{
                      rotate: 360,
                    }}
                    transition={{
                      duration: 10,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                  >
                    <Sparkles className="h-2 w-2 text-white" />
                  </motion.div>
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Status Display */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1 }}
          className="text-center mt-12"
        >
          <Card className="bg-white/10 backdrop-blur-md border-white/20 max-w-2xl mx-auto">
            <CardContent className="p-6">
              <div className="flex items-center justify-center space-x-4 mb-4">
                <Flame className="h-6 w-6 text-orange-400" />
                <span className="text-white text-lg">{user.streak || 0} day streak</span>
              </div>
              
              <h3 className="text-2xl font-light text-white mb-2">
                Today, your energy flows toward <span className="font-medium text-purple-300">Growth & Discovery</span>
              </h3>
              
              <p className="text-slate-300 leading-relaxed">
                Your constellation shows {overallScore}% overall balance. 
                {overallScore > 80 
                  ? " Your stars shine brilliantly - maintain this cosmic harmony."
                  : overallScore > 60
                  ? " Your stars are aligning - focus on dimmer areas for greater balance."
                  : " Some stars need tending - nurture them with intention and care."
                }
              </p>

              <div className="mt-6 grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-2xl font-light text-white">{lifeAreas?.length || 0}</div>
                  <div className="text-xs text-slate-400 uppercase tracking-wider">Life Pillars</div>
                </div>
                <div>
                  <div className="text-2xl font-light text-white">{overallScore}%</div>
                  <div className="text-xs text-slate-400 uppercase tracking-wider">Balance</div>
                </div>
                <div>
                  <div className="text-2xl font-light text-white">{user.goalsCompletedThisMonth || 0}</div>
                  <div className="text-xs text-slate-400 uppercase tracking-wider">This Month</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </main>
    </div>
  );
}