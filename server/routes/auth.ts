
import type { Express } from "express";
import { requireAuth, AuthenticatedRequest } from "../middleware/auth";
import { db, insertUserSchema, users } from "../storage";
import { eq } from "drizzle-orm";

const OAUTH_CONFIGS = {
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID || '',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
    redirectUri: process.env.NODE_ENV === 'production' 
      ? 'https://your-app.replit.dev/api/auth/google/callback'
      : 'http://localhost:5000/api/auth/google/callback',
    scope: [
      'https://www.googleapis.com/auth/userinfo.email',
      'https://www.googleapis.com/auth/userinfo.profile',
      'https://www.googleapis.com/auth/fitness.activity.read',
      'https://www.googleapis.com/auth/calendar.readonly',
      'https://www.googleapis.com/auth/tasks.readonly',
      'https://www.googleapis.com/auth/youtube.readonly'
    ].join(' ')
  },
  spotify: {
    clientId: process.env.SPOTIFY_CLIENT_ID || '',
    clientSecret: process.env.SPOTIFY_CLIENT_SECRET || '',
    redirectUri: process.env.NODE_ENV === 'production'
      ? 'https://your-app.replit.dev/api/auth/spotify/callback'
      : 'http://localhost:5000/api/auth/spotify/callback',
    scope: [
      'user-read-email',
      'user-read-private',
      'user-read-recently-played',
      'user-top-read',
      'playlist-read-private'
    ].join(' ')
  },
  strava: {
    clientId: process.env.STRAVA_CLIENT_ID || '',
    clientSecret: process.env.STRAVA_CLIENT_SECRET || '',
    redirectUri: process.env.NODE_ENV === 'production'
      ? 'https://your-app.replit.dev/api/auth/strava/callback'
      : 'http://localhost:5000/api/auth/strava/callback',
    scope: 'read,activity:read_all'
  }
};

export function registerAuthRoutes(app: Express) {
  // Google OAuth
  app.get("/api/auth/google", (req, res) => {
    const config = OAUTH_CONFIGS.google;
    const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?` +
      `client_id=${config.clientId}&` +
      `redirect_uri=${encodeURIComponent(config.redirectUri)}&` +
      `response_type=code&` +
      `scope=${encodeURIComponent(config.scope)}&` +
      `access_type=offline&` +
      `prompt=consent`;
    
    res.redirect(authUrl);
  });

  app.get("/api/auth/google/callback", async (req, res) => {
    const { code, error } = req.query;
    
    if (error) {
      return res.send(`
        <script>
          window.opener?.postMessage({ error: '${error}' }, '*');
          window.close();
        </script>
      `);
    }

    try {
      const config = OAUTH_CONFIGS.google;
      const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          client_id: config.clientId,
          client_secret: config.clientSecret,
          code: code as string,
          grant_type: 'authorization_code',
          redirect_uri: config.redirectUri
        })
      });

      const tokens = await tokenResponse.json();
      
      if (tokens.error) {
        throw new Error(tokens.error_description);
      }

      // Buscar informações do usuário
      const userResponse = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: `Bearer ${tokens.access_token}` }
      });
      
      const userInfo = await userResponse.json();

      // Salvar ou atualizar tokens do usuário
      // Assumindo que temos o userId em sessão ou cookie
      const userId = req.session?.userId || 1; // Temporário

      await db.update(users)
        .set({
          googleAccessToken: tokens.access_token,
          googleRefreshToken: tokens.refresh_token,
          updatedAt: new Date()
        })
        .where(eq(users.id, userId));

      res.send(`
        <script>
          window.opener?.postMessage({ success: true, service: 'google' }, '*');
          window.close();
        </script>
      `);
    } catch (error) {
      console.error('Google OAuth error:', error);
      res.send(`
        <script>
          window.opener?.postMessage({ error: 'Authentication failed' }, '*');
          window.close();
        </script>
      `);
    }
  });

  // Spotify OAuth
  app.get("/api/auth/spotify", (req, res) => {
    const config = OAUTH_CONFIGS.spotify;
    const authUrl = `https://accounts.spotify.com/authorize?` +
      `client_id=${config.clientId}&` +
      `response_type=code&` +
      `redirect_uri=${encodeURIComponent(config.redirectUri)}&` +
      `scope=${encodeURIComponent(config.scope)}`;
    
    res.redirect(authUrl);
  });

  app.get("/api/auth/spotify/callback", async (req, res) => {
    const { code, error } = req.query;
    
    if (error) {
      return res.send(`
        <script>
          window.opener?.postMessage({ error: '${error}' }, '*');
          window.close();
        </script>
      `);
    }

    try {
      const config = OAUTH_CONFIGS.spotify;
      const tokenResponse = await fetch('https://accounts.spotify.com/api/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Authorization': `Basic ${Buffer.from(`${config.clientId}:${config.clientSecret}`).toString('base64')}`
        },
        body: new URLSearchParams({
          code: code as string,
          redirect_uri: config.redirectUri,
          grant_type: 'authorization_code'
        })
      });

      const tokens = await tokenResponse.json();
      
      if (tokens.error) {
        throw new Error(tokens.error_description);
      }

      const userId = req.session?.userId || 1;

      await db.update(users)
        .set({
          spotifyAccessToken: tokens.access_token,
          spotifyRefreshToken: tokens.refresh_token,
          updatedAt: new Date()
        })
        .where(eq(users.id, userId));

      res.send(`
        <script>
          window.opener?.postMessage({ success: true, service: 'spotify' }, '*');
          window.close();
        </script>
      `);
    } catch (error) {
      console.error('Spotify OAuth error:', error);
      res.send(`
        <script>
          window.opener?.postMessage({ error: 'Authentication failed' }, '*');
          window.close();
        </script>
      `);
    }
  });

  // Strava OAuth
  app.get("/api/auth/strava", (req, res) => {
    const config = OAUTH_CONFIGS.strava;
    const authUrl = `https://www.strava.com/oauth/authorize?` +
      `client_id=${config.clientId}&` +
      `response_type=code&` +
      `redirect_uri=${encodeURIComponent(config.redirectUri)}&` +
      `approval_prompt=force&` +
      `scope=${config.scope}`;
    
    res.redirect(authUrl);
  });

  app.get("/api/auth/strava/callback", async (req, res) => {
    const { code, error } = req.query;
    
    if (error) {
      return res.send(`
        <script>
          window.opener?.postMessage({ error: '${error}' }, '*');
          window.close();
        </script>
      `);
    }

    try {
      const config = OAUTH_CONFIGS.strava;
      const tokenResponse = await fetch('https://www.strava.com/oauth/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          client_id: config.clientId,
          client_secret: config.clientSecret,
          code: code as string,
          grant_type: 'authorization_code'
        })
      });

      const tokens = await tokenResponse.json();
      
      if (tokens.error) {
        throw new Error(tokens.error_description);
      }

      const userId = req.session?.userId || 1;

      await db.update(users)
        .set({
          stravaAccessToken: tokens.access_token,
          stravaRefreshToken: tokens.refresh_token,
          updatedAt: new Date()
        })
        .where(eq(users.id, userId));

      res.send(`
        <script>
          window.opener?.postMessage({ success: true, service: 'strava' }, '*');
          window.close();
        </script>
      `);
    } catch (error) {
      console.error('Strava OAuth error:', error);
      res.send(`
        <script>
          window.opener?.postMessage({ error: 'Authentication failed' }, '*');
          window.close();
        </script>
      `);
    }
  });

  // Steam configuration (não OAuth)
  app.post("/api/integrations/steam/configure", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const { steamId, apiKey } = req.body;
      
      if (!steamId || !apiKey) {
        return res.status(400).json({ error: "Steam ID and API Key are required" });
      }

      await db.update(users)
        .set({
          steamId,
          steamApiKey: apiKey,
          updatedAt: new Date()
        })
        .where(eq(users.id, req.user!.id));

      res.json({ success: true });
    } catch (error) {
      console.error('Steam configuration error:', error);
      res.status(500).json({ error: "Failed to configure Steam" });
    }
  });

  // Check connection status
  app.get("/api/integrations/:service/status", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const { service } = req.params;
      const userId = req.user!.id;

      const user = await db.select().from(users).where(eq(users.id, userId)).limit(1);
      
      if (!user.length) {
        return res.status(404).json({ error: "User not found" });
      }

      const userData = user[0];
      let connected = false;

      switch (service) {
        case 'google-fit':
        case 'google-calendar':
        case 'youtube':
          connected = !!(userData.googleAccessToken && userData.googleRefreshToken);
          break;
        case 'spotify':
          connected = !!(userData.spotifyAccessToken && userData.spotifyRefreshToken);
          break;
        case 'steam':
          connected = !!(userData.steamId && userData.steamApiKey);
          break;
        case 'strava':
          connected = !!(userData.stravaAccessToken && userData.stravaRefreshToken);
          break;
      }

      res.json({ connected, service });
    } catch (error) {
      console.error('Status check error:', error);
      res.status(500).json({ error: "Failed to check status" });
    }
  });

  // Disconnect service
  app.post("/api/integrations/:service/disconnect", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const { service } = req.params;
      const userId = req.user!.id;

      const updateData: any = { updatedAt: new Date() };

      switch (service) {
        case 'google-fit':
        case 'google-calendar':
        case 'youtube':
          updateData.googleAccessToken = null;
          updateData.googleRefreshToken = null;
          break;
        case 'spotify':
          updateData.spotifyAccessToken = null;
          updateData.spotifyRefreshToken = null;
          break;
        case 'steam':
          updateData.steamId = null;
          updateData.steamApiKey = null;
          break;
        case 'strava':
          updateData.stravaAccessToken = null;
          updateData.stravaRefreshToken = null;
          break;
      }

      await db.update(users)
        .set(updateData)
        .where(eq(users.id, userId));

      res.json({ success: true });
    } catch (error) {
      console.error('Disconnect error:', error);
      res.status(500).json({ error: "Failed to disconnect service" });
    }
  });
}
