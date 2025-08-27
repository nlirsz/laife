import type { Express } from "express";
import { ApiIntegrationService } from "../config/api-integrations";
import { requireAuth, AuthenticatedRequest } from "../middleware/auth";
import { storage } from "../storage";

function getUserCredentials(user: any) {
  const safeUser = user || {};
  return {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID || '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
      refreshToken: safeUser.googleRefreshToken || '',
      accessToken: safeUser.googleAccessToken || '',
      apiKey: process.env.GOOGLE_API_KEY || ''
    },
    spotify: {
      clientId: process.env.SPOTIFY_CLIENT_ID || '',
      clientSecret: process.env.SPOTIFY_CLIENT_SECRET || '',
      accessToken: safeUser.spotifyAccessToken || '',
      refreshToken: safeUser.spotifyRefreshToken || ''
    },
    steam: {
      steamId: safeUser.steamId || '',
      profile: safeUser.steamProfile || ''
    },
    strava: {
      clientId: process.env.STRAVA_CLIENT_ID || '',
      clientSecret: process.env.STRAVA_CLIENT_SECRET || '',
      accessToken: safeUser.stravaAccessToken || '',
      refreshToken: safeUser.stravaRefreshToken || ''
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
  app.get("/api/integrations/google/calendar", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const userCredentials = getUserCredentials(req.user);
      const apiService = new ApiIntegrationService(userCredentials);
      const auth = await apiService.getGoogleAuth();
      const events = await apiService.getCalendarEvents(auth, 10);
      res.json(events || []);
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
  app.get("/api/integrations/spotify/profile", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const userCredentials = getUserCredentials(req.user);
      const apiService = new ApiIntegrationService(userCredentials);
      const profile = await apiService.getSpotifyProfile();
      res.json(profile || { recentTracks: [], topArtists: [] });
    } catch (error) {
      console.error('Spotify integration error:', error);
      res.status(500).json({ error: "Failed to fetch Spotify profile" });
    }
  });

  app.get("/api/integrations/spotify/recently-played", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const userCredentials = getUserCredentials(req.user);
      const apiService = new ApiIntegrationService(userCredentials);
      const recentlyPlayed = await apiService.getSpotifyRecentlyPlayed();
      res.json(recentlyPlayed || { items: [] });
    } catch (error) {
      console.error('Spotify integration error:', error);
      res.status(500).json({ error: "Failed to fetch recently played tracks" });
    }
  });

  // Steam
  app.get("/api/integrations/steam/profile", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const userCredentials = getUserCredentials(req.user);
      const apiService = new ApiIntegrationService(userCredentials);
      const profile = await apiService.getSteamPlayerSummary();
      res.json(profile || { recentGames: [], achievements: [] });
    } catch (error) {
      console.error('Steam integration error:', error);
      res.status(500).json({ error: "Failed to fetch Steam profile" });
    }
  });

  app.get("/api/integrations/steam/recent-games", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const userCredentials = getUserCredentials(req.user);
      const apiService = new ApiIntegrationService(userCredentials);
      const recentGames = await apiService.getSteamRecentlyPlayedGames();
      res.json(recentGames || []);
    } catch (error) {
      console.error('Steam integration error:', error);
      res.status(500).json({ error: "Failed to fetch recent games" });
    }
  });

  // Strava
  app.get("/api/integrations/strava/activities", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const userCredentials = getUserCredentials(req.user);
      const apiService = new ApiIntegrationService(userCredentials);
      const activities = await apiService.getStravaActivities();
      res.json(activities || []);
    } catch (error) {
      console.error('Strava integration error:', error);
      res.status(500).json({ error: "Failed to fetch Strava activities" });
    }
  });

  app.get("/api/integrations/strava/athlete", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const userCredentials = getUserCredentials(req.user);
      const apiService = new ApiIntegrationService(userCredentials);
      const athlete = await apiService.getStravaAthlete();
      res.json(athlete || { recentActivities: [], stats: {} });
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

// Function to get available integrations and their status
export async function getIntegrations(req: any, res: any) {
  try {
    const user = req.user;
    const integrations = {
      google: {
        name: "Google",
        services: ["Calendar", "Fitness", "YouTube", "Tasks"],
        connected: !!(user?.googleAccessToken && user?.googleRefreshToken),
        icon: "google",
        description: "Connect to access your Google services data"
      },
      spotify: {
        name: "Spotify",
        services: ["Recently Played", "Top Artists", "Profile"],
        connected: !!(user?.spotifyAccessToken && user?.spotifyRefreshToken),
        icon: "spotify", 
        description: "Connect to see your music listening patterns"
      },
      steam: {
        name: "Steam",
        services: ["Profile", "Recent Games", "Achievements"],
        connected: !!(user?.steamId),
        icon: "steam",
        description: "Connect to track your gaming activity"
      },
      strava: {
        name: "Strava", 
        services: ["Activities", "Athlete Data", "Statistics"],
        connected: !!(user?.stravaAccessToken && user?.stravaRefreshToken),
        icon: "strava",
        description: "Connect to monitor your fitness activities"
      }
    };

    res.json(integrations);
  } catch (error) {
    console.error('Get integrations error:', error);
    res.status(500).json({ error: "Failed to get integrations" });
  }
}

// Function to handle integration connection
export async function connectIntegration(req: any, res: any) {
  try {
    const { type, tokens } = req.body;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ error: "User not authenticated" });
    }

    if (!type || !tokens) {
      return res.status(400).json({ error: "Integration type and tokens are required" });
    }

    // Update user tokens based on integration type
    const tokenUpdates: any = {};
    
    switch (type) {
      case 'google':
        tokenUpdates.googleAccessToken = tokens.accessToken;
        tokenUpdates.googleRefreshToken = tokens.refreshToken;
        break;
      case 'spotify':
        tokenUpdates.spotifyAccessToken = tokens.accessToken;
        tokenUpdates.spotifyRefreshToken = tokens.refreshToken;
        break;
      case 'steam':
        tokenUpdates.steamId = tokens.steamId;
        tokenUpdates.steamApiKey = tokens.apiKey;
        break;
      case 'strava':
        tokenUpdates.stravaAccessToken = tokens.accessToken;
        tokenUpdates.stravaRefreshToken = tokens.refreshToken;
        break;
      default:
        return res.status(400).json({ error: "Unsupported integration type" });
    }

    // Update user tokens in storage
    await storage.updateUserTokens(userId, tokenUpdates);

    res.json({ success: true, message: `${type} integration connected successfully` });
  } catch (error) {
    console.error('Connect integration error:', error);
    res.status(500).json({ error: "Failed to connect integration" });
  }
}