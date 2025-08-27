import express from "express";
import { createServer } from "http";
import { registerRoutes } from "./routes";
import { registerIntegrationRoutes } from "./routes/integrations";
import { setupVite, serveStatic, log } from "./vite";
import session from 'express-session';
import passport from './auth/passport-config';
import { storage } from './storage';

const app = express();

// Security headers for OAuth compatibility
app.use((req, res, next) => {
  // Allow popup communication for OAuth flows
  res.setHeader('Cross-Origin-Opener-Policy', 'unsafe-none');
  // Remove COEP header that can block OAuth popups
  // res.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');
  
  // Add CORS headers for OAuth callbacks
  res.setHeader('Access-Control-Allow-Origin', req.headers.origin || '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  
  next();
});
const server = createServer(app);

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Session configuration
app.use(session({
  secret: process.env.SESSION_SECRET || 'your-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false, // Set to true in production with HTTPS
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

// Passport middleware
app.use(passport.initialize());
app.use(passport.session());

// Authentication routes
app.get('/auth/google', passport.authenticate('google', {
  scope: [
    'profile',
    'email',
    'https://www.googleapis.com/auth/fitness.read',
    'https://www.googleapis.com/auth/calendar.readonly',
    'https://www.googleapis.com/auth/tasks.readonly',
    'https://www.googleapis.com/auth/youtube.readonly'
  ]
}));

app.get('/auth/google/callback',
  passport.authenticate('google', { failureRedirect: '/login' }),
  (req, res) => {
    res.redirect('/dashboard');
  }
);

app.post('/auth/logout', (req, res) => {
  req.logout((err) => {
    if (err) {
      return res.status(500).json({ error: 'Logout failed' });
    }
    res.json({ success: true });
  });
});

app.get('/auth/user', (req, res) => {
  if (req.isAuthenticated()) {
    res.json(req.user);
  } else {
    res.status(401).json({ error: 'Not authenticated' });
  }
});

registerRoutes(app);
registerIntegrationRoutes(app);

const isProduction = process.env.NODE_ENV === "production";
if (isProduction) {
  serveStatic(app);
} else {
  setupVite(app, server);
}

// Validate OAuth environment variables
function validateOAuthEnvVars() {
  const required = {
    'SPOTIFY_CLIENT_ID': process.env.SPOTIFY_CLIENT_ID,
    'SPOTIFY_CLIENT_SECRET': process.env.SPOTIFY_CLIENT_SECRET,
    'STRAVA_CLIENT_ID': process.env.STRAVA_CLIENT_ID,
    'STRAVA_CLIENT_SECRET': process.env.STRAVA_CLIENT_SECRET,
  };

  const missing = Object.entries(required)
    .filter(([key, value]) => !value)
    .map(([key]) => key);

  if (missing.length > 0) {
    console.warn('⚠️  Missing OAuth environment variables:', missing.join(', '));
    console.warn('Integrations for these services will not work properly.');
  } else {
    console.log('✅ OAuth environment variables configured');
    
    // Debug log configured services
    console.log('📱 Configured services:');
    if (process.env.SPOTIFY_CLIENT_ID) console.log('  - Spotify OAuth');
    if (process.env.STRAVA_CLIENT_ID) console.log('  - Strava OAuth');
    if (process.env.STEAM_API_KEY) console.log('  - Steam API');
    if (process.env.GOOGLE_CLIENT_ID) console.log('  - Google OAuth');
    if (process.env.INSTAGRAM_CLIENT_ID) console.log('  - Instagram OAuth');
  }
}

validateOAuthEnvVars();

(async () => {
  const port = parseInt(process.env.PORT || '5000', 10);
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true,
  }, async () => {
    log(`serving on port ${port}`);

    // Create demo user if it doesn't exist
    try {
      const demoEmail = "demo@lifeflow.com";
      const existingUser = await storage.getUserByEmail(demoEmail);

      if (!existingUser) {
        await storage.createUser({
          username: "demo",
          name: "Usuário Demo",
          email: demoEmail
        });
        console.log("Demo user created: demo@lifeflow.com");
      }
    } catch (error) {
      console.log("Demo user setup:", error);
    }
  });
})();