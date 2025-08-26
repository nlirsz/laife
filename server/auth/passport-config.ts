
import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { storage } from '../storage';

passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID!,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
  callbackURL: "/auth/google/callback"
}, async (accessToken, refreshToken, profile, done) => {
  try {
    // Verificar se usuário já existe
    let user = await storage.getUserByEmail(profile.emails![0].value);
    
    if (!user) {
      // Criar novo usuário
      user = await storage.createUser({
        username: profile.emails![0].value.split('@')[0],
        name: profile.displayName || '',
        email: profile.emails![0].value
      });
    }

    // Salvar tokens de acesso para usar nas APIs
    await storage.updateUserTokens(user.id, {
      googleAccessToken: accessToken,
      googleRefreshToken: refreshToken
    });

    return done(null, user);
  } catch (error) {
    return done(error, null);
  }
}));

passport.serializeUser((user: any, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id: string, done) => {
  try {
    const user = await storage.getUserById(id);
    done(null, user);
  } catch (error) {
    done(error, null);
  }
});

export default passport;
