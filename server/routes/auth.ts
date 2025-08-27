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
      'openid'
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
    const redirectUri = `${getBaseUrl()}/api/auth/spotify/callback`;
    const state = `spotify:${Date.now()}`;
    
    console.log('Spotify OAuth initiated with redirect URI:', redirectUri);
    
    const authUrl = `https://accounts.spotify.com/authorize?response_type=code&client_id=${process.env.SPOTIFY_CLIENT_ID}&scope=${encodeURIComponent(scope)}&redirect_uri=${encodeURIComponent(redirectUri)}&state=${state}&show_dialog=true`;

    res.redirect(authUrl);
  });

  app.get("/api/auth/spotify/callback", async (req, res) => {
    const { code, error, state } = req.query;

    console.log('Spotify callback received:', { code: !!code, error, state });

    if (error) {
      console.error('Spotify OAuth error:', error);
      return res.send(`
        <script>
          console.log('Spotify OAuth error: ${error}');
          if (window.opener) {
            try {
              window.opener.postMessage({ 
                error: 'Acesso negado pelo Spotify', 
                service: 'spotify' 
              }, window.location.origin);
            } catch(e) {
              console.error('Failed to send error message:', e);
            }
          }
          setTimeout(() => window.close(), 1000);
        </script>
      `);
    }

    if (!code) {
      console.error('No authorization code received');
      return res.send(`
        <script>
          console.log('No authorization code received');
          if (window.opener) {
            try {
              window.opener.postMessage({ 
                error: 'Código de autorização não recebido', 
                service: 'spotify' 
              }, window.location.origin);
            } catch(e) {
              console.error('Failed to send error message:', e);
            }
          }
          setTimeout(() => window.close(), 1000);
        </script>
      `);
    }

    try {
      const redirectUri = `${getBaseUrl()}/api/auth/spotify/callback`;
      console.log('Using redirect URI for token exchange:', redirectUri);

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
      console.log('Spotify token response status:', tokenResponse.status);

      if (!tokenResponse.ok) {
        console.error('Spotify token exchange failed:', tokenData);
        throw new Error(`Token exchange failed: ${tokenData.error_description || tokenData.error}`);
      }

      // For OAuth login flow, create or find user by email from Spotify profile
      try {
        const profileResponse = await fetch('https://api.spotify.com/v1/me', {
          headers: {
            'Authorization': `Bearer ${tokenData.access_token}`
          }
        });

        if (profileResponse.ok) {
          const profile = await profileResponse.json();
          let user = await storage.getUserByEmail(profile.email);
          
          if (!user) {
            user = await storage.createUser({
              username: profile.display_name || profile.id,
              name: profile.display_name || profile.id,
              email: profile.email
            });
          }

          await storage.updateUserTokens(user.id, {
            spotifyAccessToken: tokenData.access_token,
            spotifyRefreshToken: tokenData.refresh_token
          });
          console.log(`Spotify tokens saved successfully for user: ${profile.email}`);
        }
      } catch (error) {
        console.error('Error saving Spotify tokens:', error);
      }

      res.send(`
        <script>
          console.log('Spotify authentication successful');
          if (window.opener) {
            try {
              window.opener.postMessage({ 
                success: true, 
                service: 'spotify',
                message: 'Spotify conectado com sucesso!'
              }, '*');
            } catch(e) {
              console.error('Failed to send success message:', e);
              // Fallback - try with specific origin
              try {
                window.opener.postMessage({ 
                  success: true, 
                  service: 'spotify',
                  message: 'Spotify conectado com sucesso!'
                }, '${getBaseUrl()}');
              } catch(e2) {
                console.error('Fallback also failed:', e2);
              }
            }
          }
          setTimeout(() => window.close(), 500);
        </script>
      `);
    } catch (error) {
      console.error('Spotify OAuth error:', error);
      res.send(`
        <script>
          console.log('Spotify OAuth error:', '${error.message}');
          if (window.opener) {
            try {
              window.opener.postMessage({ 
                error: 'Falha na autenticação com Spotify: ${error.message}', 
                service: 'spotify' 
              }, window.location.origin);
            } catch(e) {
              console.error('Failed to send error message:', e);
            }
          }
          setTimeout(() => window.close(), 1000);
        </script>
      `);
    }
  });

  // Strava OAuth
  app.get("/api/auth/strava", (req, res) => {
    const scope = 'read,activity:read_all';
    const redirectUri = `${getBaseUrl()}/api/auth/strava/callback`;
    const state = `strava:${Date.now()}`;
    
    console.log('Strava OAuth initiated with redirect URI:', redirectUri);
    
    const authUrl = `https://www.strava.com/oauth/authorize?client_id=${process.env.STRAVA_CLIENT_ID}&response_type=code&redirect_uri=${encodeURIComponent(redirectUri)}&approval_prompt=force&scope=${scope}&state=${state}`;

    res.redirect(authUrl);
  });

  app.get("/api/auth/strava/callback", async (req, res) => {
    const { code, error, state } = req.query;

    console.log('Strava callback received:', { code: !!code, error, state });

    if (error) {
      console.error('Strava OAuth error:', error);
      return res.send(`
        <script>
          console.log('Strava OAuth error: ${error}');
          if (window.opener) {
            try {
              window.opener.postMessage({ 
                error: 'Acesso negado pelo Strava', 
                service: 'strava' 
              }, window.location.origin);
            } catch(e) {
              console.error('Failed to send error message:', e);
            }
          }
          setTimeout(() => window.close(), 1000);
        </script>
      `);
    }

    if (!code) {
      console.error('No authorization code received from Strava');
      return res.send(`
        <script>
          console.log('No authorization code received from Strava');
          if (window.opener) {
            try {
              window.opener.postMessage({ 
                error: 'Código de autorização não recebido do Strava', 
                service: 'strava' 
              }, window.location.origin);
            } catch(e) {
              console.error('Failed to send error message:', e);
            }
          }
          setTimeout(() => window.close(), 1000);
        </script>
      `);
    }

    try {
      console.log('Strava OAuth callback - Exchanging code for tokens');

      const tokenResponse = await fetch('https://www.strava.com/oauth/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: new URLSearchParams({
          client_id: process.env.STRAVA_CLIENT_ID!,
          client_secret: process.env.STRAVA_CLIENT_SECRET!,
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

      // For OAuth login flow, the tokenData already contains athlete info
      try {
        const athleteData = tokenData.athlete;
        let email = `strava_${athleteData.id}@strava.local`;
        let user = await storage.getUserByEmail(email);
        
        if (!user) {
          user = await storage.createUser({
            username: `${athleteData.firstname}_${athleteData.lastname}`.toLowerCase().replace(' ', '_'),
            name: `${athleteData.firstname} ${athleteData.lastname}`,
            email: email
          });
        }

        await storage.updateUserTokens(user.id, {
          stravaAccessToken: tokenData.access_token,
          stravaRefreshToken: tokenData.refresh_token
        });
        console.log(`Strava tokens saved successfully for user: ${email}`);
      } catch (error) {
        console.error('Error saving Strava tokens:', error);
      }

      res.send(`
        <script>
          console.log('Strava authentication successful');
          if (window.opener) {
            try {
              window.opener.postMessage({ 
                success: true, 
                service: 'strava',
                message: 'Strava conectado com sucesso!'
              }, '*');
            } catch(e) {
              console.error('Failed to send success message:', e);
              // Fallback
              try {
                window.opener.postMessage({ 
                  success: true, 
                  service: 'strava',
                  message: 'Strava conectado com sucesso!'
                }, '${getBaseUrl()}');
              } catch(e2) {
                console.error('Fallback also failed:', e2);
              }
            }
          }
          setTimeout(() => window.close(), 500);
        </script>
      `);
    } catch (error) {
      console.error('Strava OAuth error:', error);
      res.send(`
        <script>
          console.log('Strava OAuth error:', '${error.message}');
          if (window.opener) {
            try {
              window.opener.postMessage({ 
                error: 'Falha na autenticação com Strava: ${error.message}', 
                service: 'strava' 
              }, window.location.origin);
            } catch(e) {
              console.error('Failed to send error message:', e);
            }
          }
          setTimeout(() => window.close(), 1000);
        </script>
      `);
    }
  });

  // Steam OpenID
  app.get("/api/auth/steam", (req, res) => {
    const returnTo = `${getBaseUrl()}/api/auth/steam/callback?state=steam:${Date.now()}`;
    const realm = getBaseUrl();

    console.log('Steam OpenID initiated with return URL:', returnTo);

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
      const state = query.state as string;

      console.log('Steam callback received:', { 
        mode: query['openid.mode'], 
        identity: query['openid.identity'], 
        state 
      });

      // Verificar se a resposta é válida
      if (query['openid.mode'] !== 'id_res') {
        console.error('Invalid Steam OpenID mode:', query['openid.mode']);
        return res.send(`
          <script>
            console.log('Steam authentication cancelled');
            if (window.opener) {
              try {
                window.opener.postMessage({ 
                  error: 'Autenticação Steam cancelada', 
                  service: 'steam' 
                }, window.location.origin);
              } catch(e) {
                console.error('Failed to send error message:', e);
              }
            }
            setTimeout(() => window.close(), 1000);
          </script>
        `);
      }

      // Verificar a assinatura com Steam
      const verifyParams = new URLSearchParams();
      for (const [key, value] of Object.entries(query)) {
        if (key !== 'openid.mode' && key !== 'state') {
          verifyParams.append(key, value as string);
        }
      }
      verifyParams.append('openid.mode', 'check_authentication');

      console.log('Verifying Steam authentication...');
      const verifyResponse = await fetch('https://steamcommunity.com/openid/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: verifyParams.toString()
      });

      const verifyText = await verifyResponse.text();
      console.log('Steam verification response:', verifyText);

      if (!verifyText.includes('is_valid:true')) {
        throw new Error('Steam authentication verification failed');
      }

      // Extrair Steam ID da resposta
      const claimedId = query['openid.claimed_id'] as string || query['openid.identity'] as string;
      const steamIdMatch = claimedId.match(/\/id\/(\d+)/);

      if (!steamIdMatch) {
        console.error('Could not extract Steam ID from:', claimedId);
        throw new Error('Could not extract Steam ID');
      }

      const steamId = steamIdMatch[1];
      console.log('Extracted Steam ID:', steamId);

      // Buscar informações do usuário Steam
      let steamProfile = null;
      if (process.env.STEAM_API_KEY) {
        try {
          const profileResponse = await fetch(
            `http://api.steampowered.com/ISteamUser/GetPlayerSummaries/v0002/?key=${process.env.STEAM_API_KEY}&steamids=${steamId}`
          );
          const profileData = await profileResponse.json();
          steamProfile = profileData.response?.players?.[0];
          console.log('Steam profile fetched:', steamProfile?.personaname);
        } catch (error) {
          console.log('Could not fetch Steam profile data:', error);
        }
      }

      // For Steam OpenID, create user using Steam profile data
      try {
        let email = `steam_${steamId}@steam.local`;
        let user = await storage.getUserByEmail(email);
        
        if (!user) {
          const username = steamProfile?.personaname || `steam_${steamId}`;
          user = await storage.createUser({
            username: username,
            name: steamProfile?.realname || username,
            email: email
          });
        }

        await storage.updateUserTokens(user.id, {
          steamId: steamId,
          steamProfile: steamProfile ? JSON.stringify(steamProfile) : undefined
        });
        console.log(`Steam authentication successful for user: ${email}`);
      } catch (error) {
        console.error('Error saving Steam tokens:', error);
      }

      res.send(`
        <script>
          console.log('Steam authentication successful');
          if (window.opener) {
            try {
              window.opener.postMessage({ 
                success: true, 
                service: 'steam',
                message: 'Steam conectado com sucesso!'
              }, '*');
            } catch(e) {
              console.error('Failed to send success message:', e);
              // Fallback
              try {
                window.opener.postMessage({ 
                  success: true, 
                  service: 'steam',
                  message: 'Steam conectado com sucesso!'
                }, '${getBaseUrl()}');
              } catch(e2) {
                console.error('Fallback also failed:', e2);
              }
            }
          }
          setTimeout(() => window.close(), 500);
        </script>
      `);
    } catch (error) {
      console.error('Steam OpenID error:', error);
      res.send(`
        <script>
          console.log('Steam OpenID error:', '${error.message}');
          if (window.opener) {
            try {
              window.opener.postMessage({ 
                error: 'Falha na autenticação com Steam: ${error.message}', 
                service: 'steam' 
              }, window.location.origin);
            } catch(e) {
              console.error('Failed to send error message:', e);
            }
          }
          setTimeout(() => window.close(), 1000);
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

  // Integration connection routes (different from login)
  app.get("/api/integrations/connect/google", requireAuth, (req: AuthenticatedRequest, res) => {
    const config = OAUTH_CONFIGS.google;
    const state = `${req.user!.id}:google:${Date.now()}`;
    const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?` +
      `client_id=${config.clientId}&` +
      `redirect_uri=${encodeURIComponent(`${getBaseUrl()}/api/integrations/connect/google/callback`)}&` +
      `response_type=code&` +
      `scope=${encodeURIComponent([
        'https://www.googleapis.com/auth/userinfo.email',
        'https://www.googleapis.com/auth/userinfo.profile',
        'https://www.googleapis.com/auth/fitness.activity.read',
        'https://www.googleapis.com/auth/calendar.readonly',
        'https://www.googleapis.com/auth/tasks.readonly',
        'https://www.googleapis.com/auth/youtube.readonly'
      ].join(' '))}&` +
      `access_type=offline&` +
      `prompt=consent&` +
      `state=${state}`;

    res.redirect(authUrl);
  });

  app.get("/api/integrations/connect/google/callback", async (req, res) => {
    const { code, state, error } = req.query;

    if (error) {
      console.error('Google integration error:', error);
      return res.send(`
        <script>
          window.opener?.postMessage({ error: 'Acesso negado pelo Google', service: 'google' }, '*');
          window.close();
        </script>
      `);
    }

    if (!code || !state) {
      return res.send(`
        <script>
          window.opener?.postMessage({ error: 'Dados de autorização inválidos', service: 'google' }, '*');
          window.close();
        </script>
      `);
    }

    try {
      // Extract user ID from state
      const [userId] = (state as string).split(':');

      const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          client_id: OAUTH_CONFIGS.google.clientId,
          client_secret: OAUTH_CONFIGS.google.clientSecret,
          code: code as string,
          grant_type: 'authorization_code',
          redirect_uri: `${getBaseUrl()}/api/integrations/connect/google/callback`
        })
      });

      const tokens = await tokenResponse.json();

      if (!tokenResponse.ok || tokens.error) {
        throw new Error(tokens.error_description || 'Token exchange failed');
      }

      // Save tokens to user account
      await storage.updateUserTokens(userId, {
        googleAccessToken: tokens.access_token,
        googleRefreshToken: tokens.refresh_token
      });

      console.log(`Google integration connected for user: ${userId}`);

      res.send(`
        <script>
          window.opener?.postMessage({ success: true, service: 'google', message: 'Google services conectados com sucesso!' }, '*');
          window.close();
        </script>
      `);
    } catch (error) {
      console.error('Google integration error:', error);
      res.send(`
        <script>
          window.opener?.postMessage({ error: 'Falha na conexão com Google services', service: 'google' }, '*');
          window.close();
        </script>
      `);
    }
  });

  app.get("/api/integrations/connect/spotify", requireAuth, (req: AuthenticatedRequest, res) => {
    const state = `${req.user!.id}:spotify:${Date.now()}`;
    const scope = 'user-read-recently-played user-top-read user-read-email user-read-private';
    const redirectUri = `${getBaseUrl()}/api/integrations/connect/spotify/callback`;
    const authUrl = `https://accounts.spotify.com/authorize?client_id=${process.env.SPOTIFY_CLIENT_ID}&response_type=code&redirect_uri=${encodeURIComponent(redirectUri)}&scope=${encodeURIComponent(scope)}&state=${state}&show_dialog=true`;

    res.redirect(authUrl);
  });

  app.get("/api/integrations/connect/spotify/callback", async (req, res) => {
    const { code, state, error } = req.query;

    console.log('Spotify callback received:', { code: !!code, state, error });

    if (error) {
      console.error('Spotify OAuth error:', error);
      return res.send(`
        <script>
          console.log('Spotify error:', '${error}');
          try {
            window.opener?.postMessage({ error: 'Acesso negado pelo Spotify', service: 'spotify' }, window.location.origin);
          } catch(e) {
            console.error('Failed to send message:', e);
          }
          setTimeout(() => window.close(), 1000);
        </script>
      `);
    }

    if (!code || !state) {
      return res.send(`
        <script>
          console.log('Missing code or state');
          try {
            window.opener?.postMessage({ error: 'Dados de autorização inválidos', service: 'spotify' }, window.location.origin);
          } catch(e) {
            console.error('Failed to send message:', e);
          }
          setTimeout(() => window.close(), 1000);
        </script>
      `);
    }

    try {
      const [userId] = (state as string).split(':');
      console.log('Processing Spotify callback for user:', userId);

      const redirectUri = `${getBaseUrl()}/api/integrations/connect/spotify/callback`;
      console.log('Using redirect URI:', redirectUri);

      const tokenResponse = await fetch('https://accounts.spotify.com/api/token', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/x-www-form-urlencoded',
          'Authorization': `Basic ${Buffer.from(`${process.env.SPOTIFY_CLIENT_ID}:${process.env.SPOTIFY_CLIENT_SECRET}`).toString('base64')}`
        },
        body: new URLSearchParams({
          grant_type: 'authorization_code',
          code: code as string,
          redirect_uri: redirectUri,
        })
      });

      const tokenData = await tokenResponse.json();
      console.log('Spotify token response status:', tokenResponse.status);

      if (!tokenResponse.ok) {
        console.error('Spotify token error:', tokenData);
        throw new Error(`Token exchange failed: ${tokenData.error_description || tokenData.error}`);
      }

      await storage.updateUserTokens(userId, {
        spotifyAccessToken: tokenData.access_token,
        spotifyRefreshToken: tokenData.refresh_token
      });

      console.log(`Spotify integration connected successfully for user: ${userId}`);

      res.send(`
        <script>
          console.log('Spotify success');
          try {
            window.opener?.postMessage({ 
              success: true, 
              service: 'spotify', 
              message: 'Spotify conectado com sucesso!' 
            }, window.location.origin);
          } catch(e) {
            console.error('Failed to send success message:', e);
          }
          setTimeout(() => window.close(), 1000);
        </script>
      `);
    } catch (error) {
      console.error('Spotify integration error:', error);
      res.send(`
        <script>
          console.log('Spotify integration error:', '${error.message}');
          try {
            window.opener?.postMessage({ 
              error: 'Falha na conexão com Spotify: ${error.message}', 
              service: 'spotify' 
            }, window.location.origin);
          } catch(e) {
            console.error('Failed to send error message:', e);
          }
          setTimeout(() => window.close(), 1000);
        </script>
      `);
    }
  });

  app.get("/api/integrations/connect/strava", requireAuth, (req: AuthenticatedRequest, res) => {
    const state = `${req.user!.id}:strava:${Date.now()}`;
    const scope = 'read,activity:read_all';
    const redirectUri = `${getBaseUrl()}/api/integrations/connect/strava/callback`;
    const authUrl = `https://www.strava.com/oauth/authorize?client_id=${process.env.STRAVA_CLIENT_ID}&response_type=code&redirect_uri=${encodeURIComponent(redirectUri)}&approval_prompt=force&scope=${scope}&state=${state}`;

    res.redirect(authUrl);
  });

  app.get("/api/integrations/connect/strava/callback", async (req, res) => {
    const { code, state, error } = req.query;

    console.log('Strava callback received:', { code: !!code, state, error });

    if (error) {
      console.error('Strava OAuth error:', error);
      return res.send(`
        <script>
          console.log('Strava error:', '${error}');
          try {
            window.opener?.postMessage({ error: 'Acesso negado pelo Strava', service: 'strava' }, window.location.origin);
          } catch(e) {
            console.error('Failed to send message:', e);
          }
          setTimeout(() => window.close(), 1000);
        </script>
      `);
    }

    if (!code || !state) {
      return res.send(`
        <script>
          console.log('Missing code or state');
          try {
            window.opener?.postMessage({ error: 'Dados de autorização inválidos', service: 'strava' }, window.location.origin);
          } catch(e) {
            console.error('Failed to send message:', e);
          }
          setTimeout(() => window.close(), 1000);
        </script>
      `);
    }

    try {
      const [userId] = (state as string).split(':');
      console.log('Processing Strava callback for user:', userId);

      const tokenResponse = await fetch('https://www.strava.com/oauth/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          client_id: process.env.STRAVA_CLIENT_ID!,
          client_secret: process.env.STRAVA_CLIENT_SECRET!,
          code: code as string,
          grant_type: 'authorization_code'
        })
      });

      const tokenData = await tokenResponse.json();
      console.log('Strava token response status:', tokenResponse.status);

      if (!tokenResponse.ok) {
        console.error('Strava token error:', tokenData);
        throw new Error(`Token exchange failed: ${tokenData.message || tokenData.error}`);
      }

      await storage.updateUserTokens(userId, {
        stravaAccessToken: tokenData.access_token,
        stravaRefreshToken: tokenData.refresh_token
      });

      console.log(`Strava integration connected successfully for user: ${userId}`);

      res.send(`
        <script>
          console.log('Strava success');
          try {
            window.opener?.postMessage({ 
              success: true, 
              service: 'strava', 
              message: 'Strava conectado com sucesso!' 
            }, window.location.origin);
          } catch(e) {
            console.error('Failed to send success message:', e);
          }
          setTimeout(() => window.close(), 1000);
        </script>
      `);
    } catch (error) {
      console.error('Strava integration error:', error);
      res.send(`
        <script>
          console.log('Strava integration error:', '${error.message}');
          try {
            window.opener?.postMessage({ 
              error: 'Falha na conexão com Strava: ${error.message}', 
              service: 'strava' 
            }, window.location.origin);
          } catch(e) {
            console.error('Failed to send error message:', e);
          }
          setTimeout(() => window.close(), 1000);
        </script>
      `);
    }
  });

  app.get("/api/integrations/connect/steam", requireAuth, (req: AuthenticatedRequest, res) => {
    const returnTo = `${getBaseUrl()}/api/integrations/connect/steam/callback?state=${req.user!.id}:steam:${Date.now()}`;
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

  app.get("/api/integrations/connect/steam/callback", async (req, res) => {
    try {
      console.log('Steam callback received:', req.query);

      const { 
        'openid.mode': mode,
        'openid.identity': identity,
        'openid.claimed_id': claimedId,
        state
      } = req.query;

      if (mode !== 'id_res') {
        console.error('Invalid OpenID mode:', mode);
        return res.send(`
          <script>
            console.log('Steam auth cancelled');
            try {
              window.opener?.postMessage({ error: 'Autenticação Steam cancelada', service: 'steam' }, window.location.origin);
            } catch(e) {
              console.error('Failed to send message:', e);
            }
            setTimeout(() => window.close(), 1000);
          </script>
        `);
      }

      if (!identity && !claimedId) {
        console.error('Missing identity:', { identity, claimedId });
        throw new Error('Missing Steam identity');
      }

      // Extract Steam ID from identity URL
      const identityUrl = (identity || claimedId) as string;
      const steamIdMatch = identityUrl.match(/\/id\/(\d+)/);

      if (!steamIdMatch) {
        console.error('Could not extract Steam ID from:', identityUrl);
        throw new Error('Invalid Steam identity format');
      }

      const steamId = steamIdMatch[1];
      const [userId] = ((state as string) || 'unknown:steam:0').split(':');

      console.log('Extracted Steam ID:', steamId, 'for user:', userId);

      // Fetch basic Steam profile data if API key is available
      let profileData = null;
      if (process.env.STEAM_API_KEY) {
        try {
          const profileResponse = await fetch(
            `http://api.steampowered.com/ISteamUser/GetPlayerSummaries/v0002/?key=${process.env.STEAM_API_KEY}&steamids=${steamId}`
          );
          const profileJson = await profileResponse.json();
          profileData = profileJson.response?.players?.[0];
        } catch (profileError) {
          console.log('Could not fetch Steam profile:', profileError);
        }
      }

      await storage.updateUserTokens(userId, {
        steamId: steamId,
        steamProfile: profileData ? JSON.stringify(profileData) : null
      });

      console.log(`Steam integration connected successfully for user: ${userId}`);

      res.send(`
        <script>
          console.log('Steam success');
          try {
            window.opener?.postMessage({ 
              success: true, 
              service: 'steam', 
              message: 'Steam conectado com sucesso!' 
            }, window.location.origin);
          } catch(e) {
            console.error('Failed to send success message:', e);
          }
          setTimeout(() => window.close(), 1000);
        </script>
      `);
    } catch (error) {
      console.error('Steam integration error:', error);
      res.send(`
        <script>
          console.log('Steam integration error:', '${error.message}');
          try {
            window.opener?.postMessage({ 
              error: 'Falha na conexão com Steam: ${error.message}', 
              service: 'steam' 
            }, window.location.origin);
          } catch(e) {
            console.error('Failed to send error message:', e);
          }
          setTimeout(() => window.close(), 1000);
        </script>
      `);
    }
  });

  // Token refresh endpoint
  app.post("/api/integrations/:service/refresh", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const { service } = req.params;
      const userData = req.user;

      if (service === 'google' && userData.googleRefreshToken) {
        const config = OAUTH_CONFIGS.google;
        const refreshResponse = await fetch('https://oauth2.googleapis.com/token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({
            client_id: config.clientId,
            client_secret: config.clientSecret,
            refresh_token: userData.googleRefreshToken,
            grant_type: 'refresh_token'
          })
        });

        if (refreshResponse.ok) {
          const tokens = await refreshResponse.json();
          await storage.updateUserTokens(userData.id, {
            googleAccessToken: tokens.access_token
          });
          res.json({ success: true, message: 'Token refreshed' });
        } else {
          res.status(400).json({ error: 'Failed to refresh token' });
        }
      } else if (service === 'spotify' && userData.spotifyRefreshToken) {
        const config = OAUTH_CONFIGS.spotify;
        const refreshResponse = await fetch('https://accounts.spotify.com/api/token', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'Authorization': `Basic ${Buffer.from(`${config.clientId}:${config.clientSecret}`).toString('base64')}`
          },
          body: new URLSearchParams({
            grant_type: 'refresh_token',
            refresh_token: userData.spotifyRefreshToken
          })
        });

        if (refreshResponse.ok) {
          const tokens = await refreshResponse.json();
          await storage.updateUserTokens(userData.id, {
            spotifyAccessToken: tokens.access_token
          });
          res.json({ success: true, message: 'Token refreshed' });
        } else {
          res.status(400).json({ error: 'Failed to refresh token' });
        }
      } else if (service === 'strava' && userData.stravaRefreshToken) {
        const config = OAUTH_CONFIGS.strava;
        const refreshResponse = await fetch('https://www.strava.com/oauth/token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({
            client_id: config.clientId,
            client_secret: config.clientSecret,
            grant_type: 'refresh_token',
            refresh_token: userData.stravaRefreshToken
          })
        });

        if (refreshResponse.ok) {
          const tokens = await refreshResponse.json();
          await storage.updateUserTokens(userData.id, {
            stravaAccessToken: tokens.access_token
          });
          res.json({ success: true, message: 'Token refreshed' });
        } else {
          res.status(400).json({ error: 'Failed to refresh token' });
        }
      } else if (service === 'instagram' && userData.instagramAccessToken) {
        // Instagram API does not support refresh tokens in the same way,
        // access tokens are valid for 1 hour. For longer persistence, re-authentication is needed.
        // We can check if it's expired and inform the user.
        res.status(400).json({ error: 'Instagram tokens cannot be refreshed directly. Re-authenticate to continue.' });
      } else {
        res.status(400).json({ error: 'Refresh not supported for this service or missing refresh token' });
      }
    } catch (error) {
      console.error('Token refresh error:', error);
      res.status(500).json({ error: "Failed to refresh token" });
    }
  });

  // Check connection status
  app.get("/api/integrations/:service/status", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const { service } = req.params;
      const userData = req.user;
      let connected = false;

      switch (service) {
        case 'google':
        case 'google-fit':
        case 'google-calendar':
        case 'youtube':
          connected = !!(userData.googleAccessToken && userData.googleRefreshToken);
          break;
        case 'spotify':
          connected = !!(userData.spotifyAccessToken && userData.spotifyRefreshToken);
          break;
        case 'steam':
          connected = !!(userData.steamId);
          break;
        case 'strava':
          connected = !!(userData.stravaAccessToken && userData.stravaRefreshToken);
          break;
        case 'instagram':
          connected = !!(userData.instagramAccessToken && userData.instagramUserId);
          break;
        default:
          connected = false;
      }

      res.json({ connected, service });
    } catch (error) {
      console.error('Status check error:', error);
      res.status(500).json({ error: "Failed to check status" });
    }
  });

  app.get("/api/integrations/connect/instagram", requireAuth, (req: AuthenticatedRequest, res) => {
    const state = `${req.user!.id}:instagram:${Date.now()}`;
    const config = OAUTH_CONFIGS.instagram;
    const authUrl = `https://api.instagram.com/oauth/authorize?` +
      `client_id=${config.clientId}&` +
      `redirect_uri=${encodeURIComponent(`${getBaseUrl()}/api/integrations/connect/instagram/callback`)}&` +
      `scope=${config.scope}&` +
      `response_type=code&` +
      `state=${state}`;

    res.redirect(authUrl);
  });

  app.get("/api/integrations/connect/instagram/callback", async (req, res) => {
    const { code, state, error } = req.query;

    if (error) {
      return res.send(`
        <script>
          window.opener?.postMessage({ error: 'Acesso negado pelo Instagram', service: 'instagram' }, '*');
          window.close();
        </script>
      `);
    }

    if (!code || !state) {
      return res.send(`
        <script>
          window.opener?.postMessage({ error: 'Dados de autorização inválidos', service: 'instagram' }, '*');
          window.close();
        </script>
      `);
    }

    try {
      const [userId] = (state as string).split(':');
      const config = OAUTH_CONFIGS.instagram;

      const tokenResponse = await fetch('https://api.instagram.com/oauth/access_token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          client_id: config.clientId,
          client_secret: config.clientSecret,
          grant_type: 'authorization_code',
          redirect_uri: `${getBaseUrl()}/api/integrations/connect/instagram/callback`,
          code: code as string
        })
      });

      const tokenData = await tokenResponse.json();

      if (!tokenResponse.ok) {
        throw new Error(`Token exchange failed: ${tokenData.error_message || tokenData.error}`);
      }

      await storage.updateUserTokens(userId, {
        instagramAccessToken: tokenData.access_token,
        instagramUserId: tokenData.user_id
      });

      console.log(`Instagram integration connected for user: ${userId}`);

      res.send(`
        <script>
          window.opener?.postMessage({ success: true, service: 'instagram', message: 'Instagram conectado com sucesso!' }, '*');
          window.close();
        </script>
      `);
    } catch (error) {
      console.error('Instagram integration error:', error);
      res.send(`
        <script>
          window.opener?.postMessage({ error: 'Falha na conexão com Instagram', service: 'instagram' }, '*');
          window.close();
        </script>
      `);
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
        case 'google':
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