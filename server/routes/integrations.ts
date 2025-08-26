import type { Express } from "express";
import { ApiIntegrationService } from "../config/api-integrations";
import { requireAuth, AuthenticatedRequest } from "../middleware/auth";

function getUserCredentials(user: any) {
  return {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID || '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
      refreshToken: user.googleRefreshToken || '',
      accessToken: user.googleAccessToken || '',
      apiKey: process.env.GOOGLE_API_KEY || ''
    },
    spotify: {
      clientId: process.env.SPOTIFY_CLIENT_ID || '',
      clientSecret: process.env.SPOTIFY_CLIENT_SECRET || '',
      accessToken: user.spotifyAccessToken || '',
      refreshToken: user.spotifyRefreshToken || ''
    },
    steam: {
      apiKey: user.steamApiKey || process.env.STEAM_API_KEY || '',
      steamId: user.steamId || ''
    },
    strava: {
      clientId: process.env.STRAVA_CLIENT_ID || '',
      clientSecret: process.env.STRAVA_CLIENT_SECRET || '',
      accessToken: user.stravaAccessToken || '',
      refreshToken: user.stravaRefreshToken || ''
    }
  };
}

export function registerIntegrationRoutes(app: Express) {
  // Google Fitness
  app.get("/api/integrations/google/fitness", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const userCredentials = getUserCredentials(req.user);
      const apiService = new ApiIntegrationService(userCredentials);
      const auth = await apiService.getGoogleAuth();
      const endTime = Date.now();
      const startTime = endTime - (7 * 24 * 60 * 60 * 1000); // 7 days ago

      const data = await apiService.getFitnessData(auth, startTime.toString(), endTime.toString());
      res.json(data);
    } catch (error) {
      console.error('Fitness integration error:', error);
      res.status(500).json({ error: "Failed to fetch fitness data" });
    }
  });

  // Google Calendar
  app.get("/api/integrations/google/calendar", async (req, res) => {
    try {
      // TODO: Implement Google Calendar integration
      const calendarData = [
        { 
          summary: "Team Meeting", 
          start: { dateTime: new Date().toISOString() } 
        },
        { 
          summary: "Project Review", 
          start: { dateTime: new Date(Date.now() + 86400000).toISOString() } 
        }
      ];
      res.json(calendarData);
    } catch (error) {
      console.error('Calendar integration error:', error);
      res.status(500).json({ error: "Failed to fetch calendar events" });
    }
  });

  // Google Tasks
  app.get("/api/integrations/google/tasks", async (req, res) => {
    try {
      const userCredentials = getUserCredentials(req.user);
      const apiService = new ApiIntegrationService(userCredentials);
      const auth = await apiService.getGoogleAuth();
      const tasks = await apiService.getTasks(auth);
      res.json(tasks);
    } catch (error) {
      console.error('Tasks integration error:', error);
      res.status(500).json({ error: "Failed to fetch tasks" });
    }
  });

  // YouTube Data
  app.get("/api/integrations/youtube/channel", async (req, res) => {
    try {
      const userCredentials = getUserCredentials(req.user);
      const apiService = new ApiIntegrationService(userCredentials);
      const auth = await apiService.getGoogleAuth();
      const channelData = await apiService.getYouTubeData(auth);
      res.json(channelData);
    } catch (error) {
      console.error('YouTube integration error:', error);
      res.status(500).json({ error: "Failed to fetch YouTube data" });
    }
  });

  // Gemini AI
  app.post("/api/integrations/gemini/generate-insight", async (req, res) => {
    try {
      const { prompt, userData } = req.body;
      const userCredentials = getUserCredentials(req.user);
      const apiService = new ApiIntegrationService(userCredentials);


      // Criar um prompt contextualizado com os dados do usuário
      const contextualPrompt = `
        Based on the following user data, generate a personalized insight:
        ${JSON.stringify(userData, null, 2)}

        User question/context: ${prompt}

        Please provide actionable insights and recommendations for personal growth and life balance.
      `;

      const insight = await apiService.generateInsightWithGemini(contextualPrompt);
      res.json({ insight });
    } catch (error) {
      console.error('Gemini integration error:', error);
      res.status(500).json({ error: "Failed to generate insight" });
    }
  });

  // Spotify
  app.get("/api/integrations/spotify/profile", async (req, res) => {
    try {
      // TODO: Implement Spotify integration
      const spotifyData = { recentTracks: [], topArtists: [] };
      res.json(spotifyData);
    } catch (error) {
      console.error('Spotify integration error:', error);
      res.status(500).json({ error: "Failed to fetch Spotify profile" });
    }
  });

  app.get("/api/integrations/spotify/recently-played", async (req, res) => {
    try {
      // TODO: Implement Spotify integration
      const spotifyData = { recentTracks: [], topArtists: [] };
      res.json(spotifyData);
    } catch (error) {
      console.error('Spotify integration error:', error);
      res.status(500).json({ error: "Failed to fetch recently played tracks" });
    }
  });

  // Steam
  app.get("/api/integrations/steam/profile", async (req, res) => {
    try {
      // TODO: Implement Steam integration
      const steamData = { recentGames: [], achievements: [] };
      res.json(steamData);
    } catch (error) {
      console.error('Steam integration error:', error);
      res.status(500).json({ error: "Failed to fetch Steam profile" });
    }
  });

  app.get("/api/integrations/steam/recent-games", async (req, res) => {
    try {
      // TODO: Implement Steam integration
      const steamData = { recentGames: [], achievements: [] };
      res.json(steamData);
    } catch (error) {
      console.error('Steam integration error:', error);
      res.status(500).json({ error: "Failed to fetch recent games" });
    }
  });

  // Strava
  app.get("/api/integrations/strava/activities", async (req, res) => {
    try {
      // TODO: Implement Strava integration
      const stravaData = { recentActivities: [], stats: {} };
      res.json(stravaData);
    } catch (error) {
      console.error('Strava integration error:', error);
      res.status(500).json({ error: "Failed to fetch Strava activities" });
    }
  });

  app.get("/api/integrations/strava/athlete", async (req, res) => {
    try {
      // TODO: Implement Strava integration
      const stravaData = { recentActivities: [], stats: {} };
      res.json(stravaData);
    } catch (error) {
      console.error('Strava integration error:', error);
      res.status(500).json({ error: "Failed to fetch Strava athlete data" });
    }
  });

  // Aggregate data endpoint
  app.get("/api/integrations/dashboard-data", async (req, res) => {
    try {
      const userCredentials = getUserCredentials(req.user);
      // TODO: Implement dashboard data integration
      const allData = {
        calendar: { events: [] },
        spotify: { recentTracks: [], topArtists: [] },
        steam: { recentGames: [], achievements: [] },
        strava: { recentActivities: [], stats: {} }
      };

      res.json({
        fitness: null, // Placeholder for fitness data
        calendar: allData.calendar,
        spotify: allData.spotify,
        steam: allData.steam,
        strava: allData.strava,
      });
    } catch (error) {
      console.error('Dashboard data integration error:', error);
      res.status(500).json({ error: "Failed to fetch dashboard data" });
    }
  });
}