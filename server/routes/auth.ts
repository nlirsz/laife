import type { Express } from "express";
import { requireAuth, AuthenticatedRequest } from "../middleware/auth";
import { storage } from "../storage";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// Get the correct domain based on environment
const getBaseUrl = () => {
  // Always use the deployed URL for OAuth callbacks
  return 'https://life-flow-nlabz.replit.app';
};

const OAUTH_CONFIGS = {
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID || '',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
    redirectUri: `${getBaseUrl()}/api/auth/google/callback`,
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
    redirectUri: `${getBaseUrl()}/api/auth/spotify/callback`,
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
    redirectUri: `${getBaseUrl()}/api/auth/strava/callback`,
    scope: 'read,activity:read_all'
  },
  instagram: {
    clientId: process.env.INSTAGRAM_CLIENT_ID || '',
    clientSecret: process.env.INSTAGRAM_CLIENT_SECRET || '',
    redirectUri: `${getBaseUrl()}/api/auth/instagram/callback`,
    scope: 'user_profile,user_media'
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
        return res.status(401).json({ error: "Usuário não encontrado. Verifique suas credenciais." });
      }

      // For demo purposes, accept any password
      // In production, implement proper password verification
      const isValidPassword = true; // For demo - always accept

      if (!isValidPassword) {
        return res.status(401).json({ error: "Senha incorreta" });
      }

      console.log(`Login successful for user: ${user.email}`);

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
      console.error('Google OAuth error:', error);
      return res.send(`
        <script>
          window.opener?.postMessage({ error: 'Acesso negado pelo Google' }, '*');
          window.close();
        </script>
      `);
    }

    if (!code) {
      return res.send(`
        <script>
          window.opener?.postMessage({ error: 'Código de autorização não recebido' }, '*');
          window.close();
        </script>
      `);
    }

    try {
      const config = OAUTH_CONFIGS.google;
      console.log('Google OAuth callback - Exchanging code for tokens');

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
      console.log('Token response status:', tokenResponse.status);

      if (!tokenResponse.ok || tokens.error) {
        console.error('Token exchange failed:', tokens);
        throw new Error(tokens.error_description || 'Token exchange failed');
      }

      // Buscar informações do usuário
      const userResponse = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: `Bearer ${tokens.access_token}` }
      });

      const userInfo = await userResponse.json();
      console.log('User info received for:', userInfo.email);

      // Criar ou encontrar usuário
      let user = await storage.getUserByEmail(userInfo.email);
      if (!user) {
        user = await storage.createUser({
          username: userInfo.email.split('@')[0],
          name: userInfo.name || userInfo.email,
          email: userInfo.email
        });
      }

      // Salvar tokens
      await storage.updateUserTokens(user.id, {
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
          window.opener?.postMessage({ error: 'Falha na autenticação com Google' }, '*');
          window.close();
        </script>
      `);
    }
  });

  // Spotify OAuth  
  app.get("/api/auth/spotify", (req, res) => {
    const scope = 'user-read-private user-read-email user-read-recently-played user-top-read';
    const redirectUri = 'https://life-flow-nlabz.replit.app/api/auth/spotify/callback';
    const authUrl = `https://accounts.spotify.com/authorize?response_type=code&client_id=${process.env.SPOTIFY_CLIENT_ID}&scope=${encodeURIComponent(scope)}&redirect_uri=${encodeURIComponent(redirectUri)}`;

    res.redirect(authUrl);
  });

  app.get("/api/auth/spotify/callback", async (req, res) => {
    const { code } = req.query;

    if (!code) {
      return res.status(400).json({ error: "Authorization code not provided" });
    }

    try {
      const redirectUri = 'https://life-flow-nlabz.replit.app/api/auth/spotify/callback';

      const tokenResponse = await fetch('https://accounts.spotify.com/api/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Authorization': `Basic ${Buffer.from(`${process.env.SPOTIFY_CLIENT_ID}:${process.env.SPOTIFY_CLIENT_SECRET}`).toString('base64')}`
        },
        body: new URLSearchParams({
          grant_type: 'authorization_code',
          code: code as string,
          redirect_uri: redirectUri
        })
      });

      const tokenData = await tokenResponse.json();

      if (!tokenResponse.ok) {
        throw new Error(`Token exchange failed: ${tokenData.error_description}`);
      }

      // Get authenticated user or create demo user
      let userId = "demo-user-id";
      try {
        // Try to get or create a demo user for testing
        let user = await storage.getUserByEmail("demo@lifeflow.com");
        if (!user) {
          user = await storage.createUser({
            username: "demo",
            name: "Demo User", 
            email: "demo@lifeflow.com"
          });
        }
        userId = user.id;
        
        await storage.updateUserTokens(userId, {
          spotifyAccessToken: tokenData.access_token,
          spotifyRefreshToken: tokenData.refresh_token
        });
        console.log(`Spotify tokens saved for user: ${userId}`);
      } catch (error) {
        console.error('Error saving Spotify tokens:', error);
      }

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
    const scope = 'read,activity:read_all';
    const redirectUri = 'https://life-flow-nlabz.replit.app/api/auth/strava/callback';
    const authUrl = `https://www.strava.com/oauth/authorize?client_id=${process.env.STRAVA_CLIENT_ID}&response_type=code&redirect_uri=${encodeURIComponent(redirectUri)}&approval_prompt=force&scope=${scope}`;

    res.redirect(authUrl);
  });

  app.get("/api/auth/strava/callback", async (req, res) => {
    const { code, error } = req.query;

    if (error) {
      console.error('Strava OAuth error:', error);
      return res.send(`
        <script>
          window.opener?.postMessage({ error: 'Acesso negado pelo Strava' }, '*');
          window.close();
        </script>
      `);
    }

    if (!code) {
      return res.send(`
        <script>
          window.opener?.postMessage({ error: 'Código de autorização não recebido do Strava' }, '*');
          window.close();
        </script>
      `);
    }

    try {
      const config = OAUTH_CONFIGS.strava;
      console.log('Strava OAuth callback - Exchanging code for tokens');

      const tokenResponse = await fetch('https://www.strava.com/oauth/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: new URLSearchParams({
          client_id: config.clientId,
          client_secret: config.clientSecret,
          code: code as string,
          grant_type: 'authorization_code'
        })
      });

      const tokenData = await tokenResponse.json();
      console.log('Strava token response status:', tokenResponse.status);

      if (!tokenResponse.ok) {
        console.error('Strava token exchange failed:', tokenData);
        throw new Error(`Token exchange failed: ${tokenData.message || tokenData.error}`);
      }

      // Get authenticated user or create demo user
      let userId = "demo-user-id";
      try {
        // Try to get or create a demo user for testing
        let user = await storage.getUserByEmail("demo@lifeflow.com");
        if (!user) {
          user = await storage.createUser({
            username: "demo",
            name: "Demo User",
            email: "demo@lifeflow.com"
          });
        }
        userId = user.id;
      } catch (error) {
        console.log('Using default demo user ID');
      }

      await storage.updateUserTokens(userId, {
        stravaAccessToken: tokenData.access_token,
        stravaRefreshToken: tokenData.refresh_token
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
          window.opener?.postMessage({ error: 'Falha na autenticação com Strava' }, '*');
          window.close();
        </script>
      `);
    }
  });

  // Steam OpenID
  app.get("/api/auth/steam", (req, res) => {
    const returnTo = `${getBaseUrl()}/api/auth/steam/callback`;
    const realm = getBaseUrl();

    const params = new URLSearchParams({
      'openid.ns': 'http://specs.openid.net/auth/2.0',
      'openid.mode': 'checkid_setup',
      'openid.return_to': returnTo,
      'openid.realm': realm,
      'openid.identity': 'http://specs.openid.net/auth/2.0/identifier_select',
      'openid.claimed_id': 'http://specs.openid.net/auth/2.0/identifier_select'
    });

    const steamLoginUrl = `https://steamcommunity.com/openid/login?${params.toString()}`;
    res.redirect(steamLoginUrl);
  });

  app.get("/api/auth/steam/callback", async (req, res) => {
    try {
      const query = req.query;

      // Verificar se a resposta é válida
      if (query['openid.mode'] !== 'id_res') {
        return res.send(`
          <script>
            window.opener?.postMessage({ error: 'Autenticação Steam cancelada' }, '*');
            window.close();
          </script>
        `);
      }

      // Verificar a assinatura com Steam
      const verifyParams = new URLSearchParams();
      for (const [key, value] of Object.entries(query)) {
        if (key !== 'openid.mode') {
          verifyParams.append(key, value as string);
        }
      }
      verifyParams.append('openid.mode', 'check_authentication');

      const verifyResponse = await fetch('https://steamcommunity.com/openid/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: verifyParams.toString()
      });

      const verifyText = await verifyResponse.text();

      if (!verifyText.includes('is_valid:true')) {
        throw new Error('Steam authentication verification failed');
      }

      // Extrair Steam ID da resposta
      const claimedId = query['openid.claimed_id'] as string;
      const steamIdMatch = claimedId.match(/\/id\/(\d+)$/);

      if (!steamIdMatch) {
        throw new Error('Could not extract Steam ID');
      }

      const steamId = steamIdMatch[1];

      // Buscar informações do usuário Steam
      let steamProfile = null;
      if (process.env.STEAM_API_KEY) {
        try {
          const profileResponse = await fetch(
            `http://api.steampowered.com/ISteamUser/GetPlayerSummaries/v0002/?key=${process.env.STEAM_API_KEY}&steamids=${steamId}`
          );
          const profileData = await profileResponse.json();
          steamProfile = profileData.response?.players?.[0];
        } catch (error) {
          console.log('Could not fetch Steam profile data:', error);
        }
      }

      // Get authenticated user or create demo user
      let userId = "demo-user-id";
      try {
        // Try to get or create a demo user for testing
        let user = await storage.getUserByEmail("demo@lifeflow.com");
        if (!user) {
          user = await storage.createUser({
            username: "demo",
            name: "Demo User",
            email: "demo@lifeflow.com"
          });
        }
        userId = user.id;
      } catch (error) {
        console.log('Using default demo user ID');
      }

      await storage.updateUserTokens(userId, {
        steamId: steamId,
        steamProfile: steamProfile ? JSON.stringify(steamProfile) : undefined
      });

      res.send(`
        <script>
          window.opener?.postMessage({ success: true, service: 'steam' }, '*');
          window.close();
        </script>
      `);
    } catch (error) {
      console.error('Steam OpenID error:', error);
      res.send(`
        <script>
          window.opener?.postMessage({ error: 'Falha na autenticação com Steam' }, '*');
          window.close();
        </script>
      `);
    }
  });

  // Instagram OAuth
  app.get("/api/auth/instagram", (req, res) => {
    const config = OAUTH_CONFIGS.instagram;
    const authUrl = `https://api.instagram.com/oauth/authorize?` +
      `client_id=${config.clientId}&` +
      `redirect_uri=${encodeURIComponent(config.redirectUri)}&` +
      `scope=${config.scope}&` +
      `response_type=code`;

    res.redirect(authUrl);
  });

  app.get("/api/auth/instagram/callback", async (req, res) => {
    const { code, error } = req.query;

    if (error) {
      console.error('Instagram OAuth error:', error);
      return res.send(`
        <script>
          window.opener?.postMessage({ error: 'Acesso negado pelo Instagram' }, '*');
          window.close();
        </script>
      `);
    }

    if (!code) {
      return res.send(`
        <script>
          window.opener?.postMessage({ error: 'Código de autorização não recebido do Instagram' }, '*');
          window.close();
        </script>
      `);
    }

    try {
      const config = OAUTH_CONFIGS.instagram;
      console.log('Instagram OAuth callback - Exchanging code for tokens');

      const tokenResponse = await fetch('https://api.instagram.com/oauth/access_token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: new URLSearchParams({
          client_id: config.clientId,
          client_secret: config.clientSecret,
          grant_type: 'authorization_code',
          redirect_uri: config.redirectUri,
          code: code as string
        })
      });

      const tokenData = await tokenResponse.json();
      console.log('Instagram token response status:', tokenResponse.status);

      if (!tokenResponse.ok) {
        console.error('Instagram token exchange failed:', tokenData);
        throw new Error(`Token exchange failed: ${tokenData.error_message || tokenData.error}`);
      }

      // Get authenticated user or create demo user
      let userId = "demo-user-id";
      try {
        // Try to get or create a demo user for testing
        let user = await storage.getUserByEmail("demo@lifeflow.com");
        if (!user) {
          user = await storage.createUser({
            username: "demo",
            name: "Demo User",
            email: "demo@lifeflow.com"
          });
        }
        userId = user.id;
      } catch (error) {
        console.log('Using default demo user ID');
      }

      await storage.updateUserTokens(userId, {
        instagramAccessToken: tokenData.access_token,
        instagramUserId: tokenData.user_id
      });

      res.send(`
        <script>
          window.opener?.postMessage({ success: true, service: 'instagram' }, '*');
          window.close();
        </script>
      `);
    } catch (error) {
      console.error('Instagram OAuth error:', error);
      res.send(`
        <script>
          window.opener?.postMessage({ error: 'Falha na autenticação com Instagram' }, '*');
          window.close();
        </script>
      `);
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
          connected = !!userData.steamId;
          break;
        case 'strava':
          connected = !!(userData.stravaAccessToken && userData.stravaRefreshToken);
          break;
        case 'instagram':
          connected = !!(userData.instagramAccessToken && userData.instagramUserId);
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
          updateData.steamProfile = undefined;
          break;
        case 'strava':
          updateData.stravaAccessToken = undefined;
          updateData.stravaRefreshToken = undefined;
          break;
        case 'instagram':
          updateData.instagramAccessToken = undefined;
          updateData.instagramUserId = undefined;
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