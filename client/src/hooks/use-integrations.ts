
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

export function useGoogleFitness() {
  return useQuery({
    queryKey: ["/api/integrations/google/fitness"],
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useGoogleCalendar() {
  return useQuery({
    queryKey: ["/api/integrations/google/calendar"],
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
}

export function useGoogleTasks() {
  return useQuery({
    queryKey: ["/api/integrations/google/tasks"],
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
}

export function useYouTubeChannel() {
  return useQuery({
    queryKey: ["/api/integrations/youtube/channel"],
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
}

export function useSpotifyProfile() {
  return useQuery({
    queryKey: ["/api/integrations/spotify/profile"],
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
}

export function useSpotifyRecentlyPlayed() {
  return useQuery({
    queryKey: ["/api/integrations/spotify/recently-played"],
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useSteamProfile() {
  return useQuery({
    queryKey: ["/api/integrations/steam/profile"],
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
}

export function useSteamRecentGames() {
  return useQuery({
    queryKey: ["/api/integrations/steam/recent-games"],
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useStravaActivities() {
  return useQuery({
    queryKey: ["/api/integrations/strava/activities"],
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useStravaAthlete() {
  return useQuery({
    queryKey: ["/api/integrations/strava/athlete"],
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
}

export function useDashboardData() {
  return useQuery({
    queryKey: ["/api/integrations/dashboard-data"],
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useGeminiInsight() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ prompt, userData }: { prompt: string; userData: any }) => {
      const response = await apiRequest("/api/integrations/gemini/generate-insight", {
        method: "POST",
        body: { prompt, userData },
      });
      return response;
    },
    onSuccess: () => {
      // Invalidate insights to refresh the list
      queryClient.invalidateQueries({ queryKey: ["/api/insights"] });
    },
  });
}
