
import type { Express } from "express";
import { requireAuth, AuthenticatedRequest } from "../middleware/auth";
import { storage } from "../storage";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const OAUTH_CONFIGS = {
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID || '',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
    redirectUri: process.env.REPL_URL 
      ? `${process.env.REPL_URL}/api/auth/google/callback`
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
    redirectUri: process.env.REPL_URL
      ? `${process.env.REPL_URL}/api/auth/spotify/callback`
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
    redirectUri: process.env.REPL_URL
      ? `${process.env.REPL_URL}/api/auth/strava/callback`
      : 'http://localhost:5000/api/auth/strava/callback',
    scope: 'read,activity:read_all'
  }
};

export function registerAuthRoutes(app: Express) {
  // Email/Password Login
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ error: "Email e senha são obrigatórios" });
      }

      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ error: "Email não encontrado" });
      }

      // For demo purposes, allow any password for existing users
      // In production, you would verify the hashed password with bcrypt
      // const isValidPassword = await bcrypt.compare(password, user.password);
      // if (!isValidPassword) {
      //   return res.status(401).json({ error: "Senha incorreta" });
      // }

      const token = jwt.sign(
        { userId: user.id, email: user.email },
        process.env.JWT_SECRET || "jwt_498384c6926bbad7fb039edb3c885b3044a3f46b4eac783afc45db10afa37735",
        { expiresIn: "7d" }
      );

      res.json({
        success: true,
        token,
        user: {
          id: user.id,
          username: user.username,
          name: user.name,
          email: user.email
        }
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  // Email/Password Register
  app.post("/api/auth/register", async (req, res) => {
    try {
      const { username, name, email, password } = req.body;

      if (!username || !name || !email || !password) {
        return res.status(400).json({ error: "Todos os campos são obrigatórios" });
      }

      // Check if user already exists
      const existingUser = await storage.getUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({ error: "Email já está em uso" });
      }

      // Create new user
      const user = await storage.createUser({
        username,
        name,
        email
      });

      const token = jwt.sign(
        { userId: user.id },
        process.env.JWT_SECRET || "your-secret-key",
        { expiresIn: "7d" }
      );

      res.json({
        token,
        user: {
          id: user.id,
          username: user.username,
          name: user.name,
          email: user.email
        }
      });
    } catch (error) {
      console.error('Register error:', error);
      res.status(500).json({ error: "Erro ao criar conta" });
    }
  });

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
      const userId = req.session?.userId || "demo-user-id"; // Usando ID do usuário demo

      await storage.updateUserTokens(userId, {
        googleAccessToken: tokens.access_token,
        googleRefreshToken: tokens.refresh_token
      });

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

      const userId = req.session?.userId || "demo-user-id";

      await storage.updateUserTokens(userId, {
        spotifyAccessToken: tokens.access_token,
        spotifyRefreshToken: tokens.refresh_token
      });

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

      const userId = req.session?.userId || "demo-user-id";

      await storage.updateUserTokens(userId, {
        stravaAccessToken: tokens.access_token,
        stravaRefreshToken: tokens.refresh_token
      });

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

      await storage.updateUserTokens(req.user!.id, {
        steamId,
        steamApiKey: apiKey
      });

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

      const userData = await storage.getUser(userId);
      
      if (!userData) {
        return res.status(404).json({ error: "User not found" });
      }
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

      const updateData: any = {};

      switch (service) {
        case 'google-fit':
        case 'google-calendar':
        case 'youtube':
          updateData.googleAccessToken = undefined;
          updateData.googleRefreshToken = undefined;
          break;
        case 'spotify':
          updateData.spotifyAccessToken = undefined;
          updateData.spotifyRefreshToken = undefined;
          break;
        case 'steam':
          updateData.steamId = undefined;
          updateData.steamApiKey = undefined;
          break;
        case 'strava':
          updateData.stravaAccessToken = undefined;
          updateData.stravaRefreshToken = undefined;
          break;
      }

      await storage.updateUserTokens(userId, updateData);

      res.json({ success: true });
    } catch (error) {
      console.error('Disconnect error:', error);
      res.status(500).json({ error: "Failed to disconnect service" });
    }
  });
}
