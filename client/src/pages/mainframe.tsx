import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { User, LifeArea, Goal } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Activity, 
  Cpu, 
  Zap, 
  TrendingUp, 
  Clock, 
  Database,
  Heart,
  Brain,
  Briefcase,
  Users,
  Target,
  Dumbbell
} from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid } from "recharts";

export default function Mainframe() {
  const { data: user, isLoading: userLoading } = useQuery<User>({
    queryKey: ["/api/user"],
  });

  const { data: lifeAreas, isLoading: lifeAreasLoading } = useQuery<LifeArea[]>({
    queryKey: ["/api/life-areas"],
  });

  const { data: goals } = useQuery<Goal[]>({
    queryKey: ["/api/goals"],
  });

  if (userLoading || lifeAreasLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-16 h-16 border-4 border-green-400 border-t-transparent rounded-full"
        />
        <div className="ml-4 text-green-400 font-mono text-lg">SYSTEM BOOT...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center text-red-400 font-mono">
          <div className="text-2xl mb-4">SYSTEM ERROR</div>
          <div className="text-sm">USER PROFILE NOT FOUND</div>
        </div>
      </div>
    );
  }

  const getModuleIcon = (name: string) => {
    switch (name.toLowerCase()) {
      case "health":
      case "saúde":
        return Heart;
      case "mind":
      case "mente":
      case "personal growth":
        return Brain;
      case "career":
      case "carreira": 
      case "work":
        return Briefcase;
      case "relationships":
      case "conexões":
      case "social":
        return Users;
      case "fitness":
      case "corpo":
        return Dumbbell;
      default:
        return Target;
    }
  };

  const getModulePosition = (index: number, total: number) => {
    const angle = (index / total) * 2 * Math.PI - Math.PI / 2;
    const radius = 200;
    return {
      x: Math.cos(angle) * radius,
      y: Math.sin(angle) * radius,
    };
  };

  const systemStatus = {
    energyLevel: Math.max(0, Math.min(100, (user.streak || 0) * 10 + 20)),
    syncStatus: new Date().getTime(),
    dataIntegrity: Math.round(Math.random() * 15 + 85),
    activeModules: lifeAreas?.filter(area => (area.score || 0) > 0).length || 0
  };

  const moduleData = lifeAreas?.map(area => ({
    name: area.name,
    value: area.score || 0,
    color: area.color
  })) || [];

  const weeklyData = [
    { day: 'MON', productivity: 75, energy: 80 },
    { day: 'TUE', productivity: 85, energy: 70 },
    { day: 'WED', productivity: 65, energy: 90 },
    { day: 'THU', productivity: 90, energy: 85 },
    { day: 'FRI', productivity: 80, energy: 75 },
    { day: 'SAT', productivity: 60, energy: 95 },
    { day: 'SUN', productivity: 70, energy: 85 }
  ];

  return (
    <div className="min-h-screen bg-black text-green-400 relative overflow-hidden">
      {/* Animated grid background */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0" 
          style={{
            backgroundImage: 'linear-gradient(rgba(34, 197, 94, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(34, 197, 94, 0.1) 1px, transparent 1px)',
            backgroundSize: '20px 20px'
          }}
        />
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 relative z-10">
        {/* System Status Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 text-center"
        >
          <h1 className="text-4xl font-bold font-mono text-green-400 mb-2 tracking-wider">
            MAINFRAME_STATUS
          </h1>
          <div className="flex justify-center space-x-8 text-sm font-mono">
            <div>USER: <span className="text-cyan-400">{user.name.toUpperCase()}</span></div>
            <div>UPTIME: <span className="text-cyan-400">{user.streak || 0} DAYS</span></div>
            <div>STATUS: <span className="text-green-400">ACTIVE</span></div>
          </div>
        </motion.div>

        {/* HUD Status Widgets */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-12">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="bg-gray-900/80 border-green-400/30 backdrop-blur-sm">
              <CardContent className="p-4">
                <div className="flex items-center space-x-3">
                  <Zap className="h-8 w-8 text-yellow-400" />
                  <div>
                    <div className="text-2xl font-bold font-mono text-white">
                      {systemStatus.energyLevel}%
                    </div>
                    <div className="text-xs text-gray-400 uppercase tracking-wider">
                      Energy Level
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="bg-gray-900/80 border-green-400/30 backdrop-blur-sm">
              <CardContent className="p-4">
                <div className="flex items-center space-x-3">
                  <TrendingUp className="h-8 w-8 text-green-400" />
                  <div>
                    <div className="text-2xl font-bold font-mono text-white">
                      {goals?.filter(g => g.status === 'active').length || 0}
                    </div>
                    <div className="text-xs text-gray-400 uppercase tracking-wider">
                      Active Goals
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="bg-gray-900/80 border-green-400/30 backdrop-blur-sm">
              <CardContent className="p-4">
                <div className="flex items-center space-x-3">
                  <Database className="h-8 w-8 text-blue-400" />
                  <div>
                    <div className="text-2xl font-bold font-mono text-white">
                      {systemStatus.dataIntegrity}%
                    </div>
                    <div className="text-xs text-gray-400 uppercase tracking-wider">
                      Data Integrity
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card className="bg-gray-900/80 border-green-400/30 backdrop-blur-sm">
              <CardContent className="p-4">
                <div className="flex items-center space-x-3">
                  <Clock className="h-8 w-8 text-purple-400" />
                  <div>
                    <div className="text-sm font-mono text-white">
                      {new Date().toLocaleTimeString('en-US', { 
                        hour12: false, 
                        hour: '2-digit', 
                        minute: '2-digit',
                        second: '2-digit'
                      })}
                    </div>
                    <div className="text-xs text-gray-400 uppercase tracking-wider">
                      Last Sync
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Core System Visualization */}
        <div className="flex items-center justify-center min-h-[500px] relative mb-12">
          {/* Central Core */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 1, type: "spring" }}
            className="absolute z-20"
          >
            <motion.div
              animate={{ 
                boxShadow: [
                  "0 0 20px rgba(34, 197, 94, 0.5)",
                  "0 0 40px rgba(34, 197, 94, 0.8)", 
                  "0 0 20px rgba(34, 197, 94, 0.5)"
                ]
              }}
              transition={{ duration: 2, repeat: Infinity }}
              className="w-24 h-24 bg-gradient-to-br from-green-400 to-cyan-400 rounded-lg flex items-center justify-center border-2 border-green-300"
            >
              <Cpu className="h-12 w-12 text-black" />
            </motion.div>
            <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 text-green-400 text-xs font-mono">
              CORE
            </div>
          </motion.div>

          {/* Data Circuits */}
          {lifeAreas?.map((module, index) => {
            const position = getModulePosition(index, lifeAreas.length);
            const Icon = getModuleIcon(module.name);
            const activity = (module.score || 0) / 100;
            
            return (
              <motion.div
                key={module.id}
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
                data-testid={`module-${module.name.toLowerCase()}`}
              >
                {/* Data Circuit Line */}
                <motion.div
                  className="absolute bg-gradient-to-r from-transparent via-green-400 to-transparent h-px"
                  style={{
                    width: Math.sqrt(position.x ** 2 + position.y ** 2) - 60,
                    transform: `rotate(${Math.atan2(position.y, position.x)}rad)`,
                    transformOrigin: 'left center',
                    left: -position.x + 48,
                    top: '50%',
                    opacity: 0.6
                  }}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 1.5, delay: index * 0.1 }}
                >
                  {/* Data Flow Animation */}
                  <motion.div
                    className="absolute w-2 h-2 bg-green-400 rounded-full"
                    animate={{
                      x: [0, Math.sqrt(position.x ** 2 + position.y ** 2) - 60],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "linear",
                      delay: index * 0.3,
                    }}
                    style={{
                      opacity: activity,
                    }}
                  />
                </motion.div>
                
                {/* Module Node */}
                <motion.div 
                  className="w-16 h-16 bg-gray-900 border-2 border-green-400 rounded-lg flex items-center justify-center relative"
                  animate={{
                    borderColor: [`rgba(34, 197, 94, ${0.3 + activity * 0.7})`, `rgba(34, 197, 94, 1)`, `rgba(34, 197, 94, ${0.3 + activity * 0.7})`],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                >
                  <Icon className="h-6 w-6 text-green-400" />
                  
                  {/* Activity Indicator */}
                  <div 
                    className="absolute -top-1 -right-1 w-3 h-3 rounded-full"
                    style={{
                      backgroundColor: activity > 0.7 ? '#22c55e' : activity > 0.3 ? '#eab308' : '#ef4444'
                    }}
                  />
                </motion.div>
                
                {/* Module Info */}
                <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 text-center">
                  <div className="text-xs font-mono text-green-400 whitespace-nowrap">
                    {module.name.toUpperCase()}
                  </div>
                  <div className="text-xs text-gray-400">
                    {module.score || 0}%
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Data Analytics */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Module Distribution */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
          >
            <Card className="bg-gray-900/80 border-green-400/30 backdrop-blur-sm">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold font-mono text-green-400 mb-4">
                  MODULE_DISTRIBUTION
                </h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={moduleData}
                        cx="50%"
                        cy="50%"
                        innerRadius={40}
                        outerRadius={80}
                        paddingAngle={2}
                        dataKey="value"
                      >
                        {moduleData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={`#${entry.color}`} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-4 space-y-2">
                  {moduleData.map((module, index) => (
                    <div key={index} className="flex items-center justify-between text-sm">
                      <div className="flex items-center space-x-2">
                        <div 
                          className="w-3 h-3 rounded-sm" 
                          style={{ backgroundColor: `#${module.color}` }}
                        />
                        <span className="font-mono text-gray-300">{module.name}</span>
                      </div>
                      <span className="font-mono text-green-400">{module.value}%</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Performance Metrics */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1 }}
          >
            <Card className="bg-gray-900/80 border-green-400/30 backdrop-blur-sm">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold font-mono text-green-400 mb-4">
                  WEEKLY_PERFORMANCE
                </h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={weeklyData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                      <XAxis 
                        dataKey="day" 
                        stroke="#6b7280"
                        fontSize={12}
                        fontFamily="monospace"
                      />
                      <YAxis 
                        stroke="#6b7280"
                        fontSize={12}
                        fontFamily="monospace"
                      />
                      <Line 
                        type="monotone" 
                        dataKey="productivity" 
                        stroke="#22c55e" 
                        strokeWidth={2}
                        dot={{ fill: '#22c55e', strokeWidth: 2, r: 4 }}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="energy" 
                        stroke="#06b6d4" 
                        strokeWidth={2}
                        dot={{ fill: '#06b6d4', strokeWidth: 2, r: 4 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-4 flex justify-center space-x-6 text-sm font-mono">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-green-400 rounded-sm" />
                    <span className="text-gray-300">Productivity</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-cyan-400 rounded-sm" />
                    <span className="text-gray-300">Energy</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* System Messages */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
          className="mt-8"
        >
          <Card className="bg-gray-900/80 border-green-400/30 backdrop-blur-sm">
            <CardContent className="p-4">
              <div className="flex items-center space-x-2 mb-2">
                <Activity className="h-4 w-4 text-green-400" />
                <span className="font-mono text-green-400 text-sm">SYSTEM_LOG</span>
              </div>
              <div className="space-y-1 text-xs font-mono text-gray-300">
                <div>[{new Date().toLocaleTimeString('en-US', { hour12: false })}] MAINFRAME: System initialization complete</div>
                <div>[{new Date().toLocaleTimeString('en-US', { hour12: false })}] CORE: {systemStatus.activeModules} modules active</div>
                <div>[{new Date().toLocaleTimeString('en-US', { hour12: false })}] STATUS: All systems operational</div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </main>
    </div>
  );
}