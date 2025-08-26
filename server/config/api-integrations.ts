
import { google } from 'googleapis';

export interface ApiCredentials {
  google?: {
    clientId: string;
    clientSecret: string;
    refreshToken: string;
    apiKey: string;
  };
  spotify?: {
    clientId: string;
    clientSecret: string;
    accessToken?: string;
    refreshToken?: string;
  };
  steam?: {
    apiKey: string;
    steamId: string;
  };
  strava?: {
    clientId: string;
    clientSecret: string;
    accessToken?: string;
    refreshToken?: string;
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
      'http://localhost:5000/auth/google/callback'
    );

    oauth2Client.setCredentials({
      refresh_token: this.credentials.google.refreshToken
    });

    return oauth2Client;
  }

  // Google Fit API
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
      return [];
    }
  }

  // Google Tasks API
  async getTasks(auth: any) {
    const tasks = google.tasks({ version: 'v1', auth });
    
    try {
      const response = await tasks.tasks.list({
        tasklist: '@default'
      });
      
      return response.data.items;
    } catch (error) {
      console.error('Tasks API error:', error);
      return [];
    }
  }

  // YouTube Data API
  async getYouTubeData(auth: any, channelId?: string) {
    const youtube = google.youtube({ version: 'v3', auth });
    
    try {
      if (channelId) {
        const response = await youtube.channels.list({
          part: ['snippet', 'statistics'],
          id: [channelId]
        });
        return response.data.items;
      } else {
        // Get user's channel
        const response = await youtube.channels.list({
          part: ['snippet', 'statistics'],
          mine: true
        });
        return response.data.items;
      }
    } catch (error) {
      console.error('YouTube API error:', error);
      return [];
    }
  }

  // Gemini AI Integration
  async generateInsightWithGemini(prompt: string) {
    if (!this.credentials.google?.apiKey) {
      throw new Error('Google API key not configured');
    }

    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${this.credentials.google.apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: prompt
            }]
          }]
        })
      });

      const data = await response.json();
      return data.candidates?.[0]?.content?.parts?.[0]?.text || 'No insight generated';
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
    if (!this.credentials.steam?.apiKey || !this.credentials.steam?.steamId) {
      throw new Error('Steam credentials not configured');
    }

    try {
      const response = await fetch(
        `http://api.steampowered.com/ISteamUser/GetPlayerSummaries/v0002/?key=${this.credentials.steam.apiKey}&steamids=${this.credentials.steam.steamId}`
      );

      const data = await response.json();
      return data.response?.players?.[0] || null;
    } catch (error) {
      console.error('Steam API error:', error);
      return null;
    }
  }

  async getSteamRecentlyPlayedGames() {
    if (!this.credentials.steam?.apiKey || !this.credentials.steam?.steamId) {
      throw new Error('Steam credentials not configured');
    }

    try {
      const response = await fetch(
        `http://api.steampowered.com/IPlayerService/GetRecentlyPlayedGames/v0001/?key=${this.credentials.steam.apiKey}&steamid=${this.credentials.steam.steamId}&format=json`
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
      const response = await fetch('https://www.strava.com/api/v3/athlete/activities', {
        headers: {
          'Authorization': `Bearer ${this.credentials.strava.accessToken}`
        }
      });

      return await response.json();
    } catch (error) {
      console.error('Strava API error:', error);
      return [];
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
}
