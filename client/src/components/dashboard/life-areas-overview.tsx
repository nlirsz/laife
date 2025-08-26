import { LifeArea } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { Heart, Briefcase, Users, Brain, ArrowUp, ArrowDown } from "lucide-react";

interface LifeAreasOverviewProps {
  lifeAreas: LifeArea[];
}

export default function LifeAreasOverview({ lifeAreas }: LifeAreasOverviewProps) {
  const getIcon = (iconName: string) => {
    switch (iconName) {
      case "heart":
        return <Heart className="h-5 w-5 text-white" />;
      case "briefcase":
        return <Briefcase className="h-5 w-5 text-white" />;
      case "users":
        return <Users className="h-5 w-5 text-white" />;
      case "brain":
        return <Brain className="h-5 w-5 text-white" />;
      default:
        return <Heart className="h-5 w-5 text-white" />;
    }
  };

  const getColorClasses = (color: string) => {
    switch (color) {
      case "green":
        return "from-green-400 to-green-500 text-green-600";
      case "blue":
        return "from-blue-400 to-blue-500 text-blue-600";
      case "purple":
        return "from-purple-400 to-purple-500 text-purple-600";
      case "orange":
        return "from-orange-400 to-orange-500 text-orange-600";
      default:
        return "from-slate-400 to-slate-500 text-slate-600";
    }
  };

  const formatLastUpdated = (date: Date) => {
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - new Date(date).getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return "Just now";
    if (diffInHours === 1) return "1 hour ago";
    if (diffInHours < 24) return `${diffInHours} hours ago`;
    if (diffInHours < 48) return "Yesterday";
    return `${Math.floor(diffInHours / 24)} days ago`;
  };

  return (
    <div>
      <h3 className="text-xl font-semibold text-foreground mb-6">Visão Geral das Áreas</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {lifeAreas.map((area) => {
          const colorClasses = getColorClasses(area.color);
          const isPositiveChange = (area.weeklyChange || 0) >= 0;
          
          return (
            <Card 
              key={area.id} 
              className="hover:shadow-lg transition-all duration-300 group cursor-pointer"
              data-testid={`card-life-area-${area.name.toLowerCase()}`}
            >
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className={`w-10 h-10 bg-gradient-to-r ${colorClasses.split(' ')[0]} ${colorClasses.split(' ')[1]} rounded-lg flex items-center justify-center`}>
                      {getIcon(area.icon)}
                    </div>
                    <h4 className="font-semibold text-foreground" data-testid={`text-area-name-${area.name.toLowerCase()}`}>
                      {area.name}
                    </h4>
                  </div>
                  <div className="text-right">
                    <div className={`text-2xl font-bold ${colorClasses.split(' ')[2]}`} data-testid={`text-area-score-${area.name.toLowerCase()}`}>
                      {area.score}%
                    </div>
                    <div className={`text-xs flex items-center ${isPositiveChange ? 'text-green-500' : 'text-red-500'}`}>
                      {isPositiveChange ? <ArrowUp className="h-3 w-3 mr-1" /> : <ArrowDown className="h-3 w-3 mr-1" />}
                      {Math.abs(area.weeklyChange || 0)}% esta semana
                    </div>
                  </div>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mb-3">
                  <div 
                    className={`bg-gradient-to-r ${colorClasses.split(' ')[0]} ${colorClasses.split(' ')[1]} h-2 rounded-full transition-all duration-500 group-hover:shadow-sm`}
                    style={{ width: `${area.score}%` }}
                  ></div>
                </div>
                <p className="text-sm text-muted-foreground">
                  {area.activeGoals || 0} metas ativas • Última atualização {area.lastUpdated ? formatLastUpdated(area.lastUpdated) : 'Nunca'}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
