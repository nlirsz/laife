
import { google } from 'googleapis';
import { GoogleGenerativeAI } from '@google/generative-ai';

export interface ApiCredentials {
  google?: {
    clientId: string;
    clientSecret: string;
    refreshToken: string;
    accessToken: string;
    apiKey: string;
  };
  spotify?: {
    clientId: string;
    clientSecret: string;
    accessToken?: string;
    refreshToken?: string;
  };
  steam?: {
    steamId: string;
    profile?: string;
  };
  strava?: {
    clientId: string;
    clientSecret: string;
    accessToken?: string;
    refreshToken?: string;
  };
  instagram?: {
    accessToken?: string;
    userId?: string;
  };
}

export class ApiIntegrationService {
  private credentials: ApiCredentials;

  constructor(credentials: ApiCredentials) {
    this.credentials = credentials;
  }

  // Google APIs
  async getGoogleAuth() {
    if (!this.credentials.google) throw new Error('Google credentials not configured');
    
    const oauth2Client = new google.auth.OAuth2(
      this.credentials.google.clientId,
      this.credentials.google.clientSecret,
      'https://life-flow-nlabz.replit.app/api/auth/google/callback'
    );

    oauth2Client.setCredentials({
      access_token: this.credentials.google.accessToken,
      refresh_token: this.credentials.google.refreshToken
    });

    return oauth2Client;
  }

  // Google Fitness API
  async getFitnessData(auth: any, startTime: string, endTime: string) {
    const fitness = google.fitness({ version: 'v1', auth });
    
    try {
      const response = await fitness.users.dataSources.datasets.get({
        userId: 'me',
        dataSourceId: 'derived:com.google.step_count.delta:com.google.android.gms:estimated_steps',
        datasetId: `${startTime}-${endTime}`
      });
      
      return response.data;
    } catch (error) {
      console.error('Fitness API error:', error);
      return null;
    }
  }

  // Google Calendar API
  async getCalendarEvents(auth: any, maxResults = 10) {
    const calendar = google.calendar({ version: 'v3', auth });
    
    try {
      const response = await calendar.events.list({
        calendarId: 'primary',
        timeMin: new Date().toISOString(),
        maxResults,
        singleEvents: true,
        orderBy: 'startTime'
      });
      
      return response.data.items;
    } catch (error) {
      console.error('Calendar API error:', error);
      return null;
    }
  }

  // Google Tasks API
  async getTasks(auth: any) {
    const tasks = google.tasks({ version: 'v1', auth });
    
    try {
      const response = await tasks.tasks.list({
        tasklist: '@default',
        maxResults: 50
      });
      
      return response.data.items;
    } catch (error) {
      console.error('Tasks API error:', error);
      return null;
    }
  }

  // YouTube Data API
  async getYouTubeData(auth: any) {
    const youtube = google.youtube({ version: 'v3', auth });
    
    try {
      const response = await youtube.channels.list({
        part: ['snippet', 'statistics'],
        mine: true
      });
      
      return response.data.items?.[0];
    } catch (error) {
      console.error('YouTube API error:', error);
      return null;
    }
  }

  // Gemini AI
  async generateInsightWithGemini(prompt: string) {
    if (!this.credentials.google?.apiKey) {
      throw new Error('Google API key not configured');
    }
    
    try {
      const genAI = new GoogleGenerativeAI(this.credentials.google.apiKey);
      const model = genAI.getGenerativeModel({ model: "gemini-pro" });
      
      const result = await model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error('Gemini API error:', error);
      throw error;
    }
  }

  // Spotify API
  async getSpotifyProfile() {
    if (!this.credentials.spotify?.accessToken) {
      throw new Error('Spotify access token not configured');
    }

    try {
      const response = await fetch('https://api.spotify.com/v1/me', {
        headers: {
          'Authorization': `Bearer ${this.credentials.spotify.accessToken}`
        }
      });

      return await response.json();
    } catch (error) {
      console.error('Spotify API error:', error);
      return null;
    }
  }

  async getSpotifyRecentlyPlayed() {
    if (!this.credentials.spotify?.accessToken) {
      throw new Error('Spotify access token not configured');
    }

    try {
      const response = await fetch('https://api.spotify.com/v1/me/player/recently-played?limit=50', {
        headers: {
          'Authorization': `Bearer ${this.credentials.spotify.accessToken}`
        }
      });

      return await response.json();
    } catch (error) {
      console.error('Spotify API error:', error);
      return null;
    }
  }

  // Steam API
  async getSteamPlayerSummary() {
    if (!this.credentials.steam?.steamId) {
      throw new Error('Steam ID not configured');
    }

    // Se temos um perfil salvo, retornar ele
    if (this.credentials.steam.profile) {
      try {
        return JSON.parse(this.credentials.steam.profile);
      } catch (error) {
        console.error('Error parsing Steam profile:', error);
      }
    }

    // Se temos uma API key global, tentar buscar dados atualizados
    const apiKey = process.env.STEAM_API_KEY;
    if (!apiKey) {
      return { steamid: this.credentials.steam.steamId, personaname: 'Steam User' };
    }

    try {
      const response = await fetch(
        `http://api.steampowered.com/ISteamUser/GetPlayerSummaries/v0002/?key=${apiKey}&steamids=${this.credentials.steam.steamId}`
      );

      const data = await response.json();
      return data.response?.players?.[0] || { steamid: this.credentials.steam.steamId, personaname: 'Steam User' };
    } catch (error) {
      console.error('Steam API error:', error);
      return { steamid: this.credentials.steam.steamId, personaname: 'Steam User' };
    }
  }

  async getSteamRecentlyPlayedGames() {
    if (!this.credentials.steam?.steamId) {
      throw new Error('Steam ID not configured');
    }

    const apiKey = process.env.STEAM_API_KEY;
    if (!apiKey) {
      // Retornar dados mock se não temos API key
      return [];
    }

    try {
      const response = await fetch(
        `http://api.steampowered.com/IPlayerService/GetRecentlyPlayedGames/v0001/?key=${apiKey}&steamid=${this.credentials.steam.steamId}&format=json`
      );

      const data = await response.json();
      return data.response?.games || [];
    } catch (error) {
      console.error('Steam API error:', error);
      return [];
    }
  }

  // Strava API
  async getStravaActivities() {
    if (!this.credentials.strava?.accessToken) {
      throw new Error('Strava access token not configured');
    }

    try {
      const response = await fetch('https://www.strava.com/api/v3/athlete/activities?per_page=30', {
        headers: {
          'Authorization': `Bearer ${this.credentials.strava.accessToken}`
        }
      });

      return await response.json();
    } catch (error) {
      console.error('Strava API error:', error);
      return null;
    }
  }

  async getStravaAthlete() {
    if (!this.credentials.strava?.accessToken) {
      throw new Error('Strava access token not configured');
    }

    try {
      const response = await fetch('https://www.strava.com/api/v3/athlete', {
        headers: {
          'Authorization': `Bearer ${this.credentials.strava.accessToken}`
        }
      });

      return await response.json();
    } catch (error) {
      console.error('Strava API error:', error);
      return null;
    }
  }

  // Instagram API
  async getInstagramProfile() {
    if (!this.credentials.instagram?.accessToken) {
      throw new Error('Instagram access token not configured');
    }

    try {
      const response = await fetch(`https://graph.instagram.com/me?fields=id,username,account_type,media_count&access_token=${this.credentials.instagram.accessToken}`);
      return await response.json();
    } catch (error) {
      console.error('Instagram API error:', error);
      return null;
    }
  }

  async getInstagramMedia() {
    if (!this.credentials.instagram?.accessToken) {
      throw new Error('Instagram access token not configured');
    }

    try {
      const response = await fetch(`https://graph.instagram.com/me/media?fields=id,caption,media_type,media_url,thumbnail_url,timestamp&access_token=${this.credentials.instagram.accessToken}`);
      return await response.json();
    } catch (error) {
      console.error('Instagram API error:', error);
      return null;
    }
  }
}
