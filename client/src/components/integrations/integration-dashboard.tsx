
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import ConnectionStatus from "./connection-status";
import { 
  Activity, Calendar, Music, Gamepad2, Mountain, 
  Youtube, Dumbbell, Clock, TrendingUp, RefreshCw, Settings 
} from "lucide-react";
import { 
  useDashboardData, 
  useSpotifyRecentlyPlayed, 
  useStravaActivities, 
  useSteamRecentGames,
  useGoogleCalendar 
} from "@/hooks/use-integrations";

export default function IntegrationDashboard() {
  const { data: dashboardData, isLoading, refetch } = useDashboardData();
  const { data: spotifyData } = useSpotifyRecentlyPlayed();
  const { data: stravaData } = useStravaActivities();
  const { data: steamData } = useSteamRecentGames();
  const { data: calendarData } = useGoogleCalendar();

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader>
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="h-3 bg-gray-200 rounded"></div>
                <div className="h-3 bg-gray-200 rounded w-2/3"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          Connected Integrations
        </h2>
        <Button onClick={() => refetch()} variant="outline" size="sm">
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh All
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Google Calendar */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-medium">
              <Calendar className="h-4 w-4 text-blue-600" />
              Google Calendar
              <ConnectionStatus status={calendarData ? 'active' : 'inactive'} />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Próximos eventos: {calendarData?.length || 0}
              </p>
              {calendarData?.slice(0, 2).map((event: any, index: number) => (
                <div key={index} className="text-xs p-2 bg-gray-50 dark:bg-gray-800 rounded">
                  <div className="font-medium truncate">{event.summary}</div>
                  <div className="text-gray-500">
                    {new Date(event.start?.dateTime || event.start?.date).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Spotify */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-medium">
              <Music className="h-4 w-4 text-green-600" />
              Spotify
              <Badge variant="outline" className="text-xs">Connected</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Músicas recentes: {spotifyData?.items?.length || 0}
              </p>
              {spotifyData?.items?.slice(0, 2).map((item: any, index: number) => (
                <div key={index} className="text-xs p-2 bg-gray-50 dark:bg-gray-800 rounded">
                  <div className="font-medium truncate">{item.track.name}</div>
                  <div className="text-gray-500 truncate">{item.track.artists[0].name}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Steam */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-medium">
              <Gamepad2 className="h-4 w-4 text-blue-800" />
              Steam
              <Badge variant="outline" className="text-xs">Connected</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Jogos recentes: {steamData?.length || 0}
              </p>
              {steamData?.slice(0, 2).map((game: any, index: number) => (
                <div key={index} className="text-xs p-2 bg-gray-50 dark:bg-gray-800 rounded">
                  <div className="font-medium truncate">{game.name}</div>
                  <div className="text-gray-500 flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {Math.round(game.playtime_2weeks || 0)} min recentes
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Strava */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-medium">
              <Mountain className="h-4 w-4 text-orange-600" />
              Strava
              <Badge variant="outline" className="text-xs">Connected</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Atividades recentes: {stravaData?.length || 0}
              </p>
              {stravaData?.slice(0, 2).map((activity: any, index: number) => (
                <div key={index} className="text-xs p-2 bg-gray-50 dark:bg-gray-800 rounded">
                  <div className="font-medium truncate">{activity.name}</div>
                  <div className="text-gray-500 flex items-center gap-2">
                    <Activity className="h-3 w-3" />
                    {activity.type} • {(activity.distance / 1000).toFixed(1)}km
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Google Fit */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-medium">
              <Dumbbell className="h-4 w-4 text-red-600" />
              Google Fit
              <Badge variant="outline" className="text-xs">Connected</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Dados de saúde disponíveis
              </p>
              <div className="text-xs p-2 bg-gray-50 dark:bg-gray-800 rounded">
                <div className="flex items-center justify-between">
                  <span>Passos esta semana</span>
                  <TrendingUp className="h-3 w-3 text-green-500" />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* YouTube */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-medium">
              <Youtube className="h-4 w-4 text-red-600" />
              YouTube
              <Badge variant="outline" className="text-xs">Connected</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Canal conectado
              </p>
              <div className="text-xs p-2 bg-gray-50 dark:bg-gray-800 rounded">
                <div className="font-medium">Analytics disponíveis</div>
                <div className="text-gray-500">Dados do seu canal</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export { IntegrationDashboard };
