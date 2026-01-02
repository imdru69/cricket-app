
import { GoogleGenAI, Type } from "@google/genai";
import { Match, MatchDetails, GroundingSource, Series, Player, PlayerDetail } from "../types";

const CRICKET_DATA_KEY = '70e2af2c-6927-4e30-8f3c-42df4775bc6f';

/**
 * Universally safe retrieval of API keys for web environments.
 * Prevents ReferenceErrors when process is not defined.
 */
const getApiKey = (): string => {
  try {
    // Check for process.env in environments that support it (Node/Bundlers)
    if (typeof process !== 'undefined' && process.env && process.env.API_KEY) {
      return process.env.API_KEY;
    }
    // Check for window.process if defined by some shims
    if (typeof window !== 'undefined' && (window as any).process?.env?.API_KEY) {
      return (window as any).process.env.API_KEY;
    }
  } catch (e) {
    // Fail silently
  }
  return '';
};

// Create a singleton instance if key is available, otherwise null
const createAiClient = () => {
  const key = getApiKey();
  if (!key) return null;
  try {
    return new GoogleGenAI({ apiKey: key });
  } catch (e) {
    console.error("Failed to initialize GoogleGenAI:", e);
    return null;
  }
};

const ai = createAiClient();

let countryCache: any[] = [];

const fetchFlags = async () => {
  if (countryCache.length > 0) return countryCache;
  try {
    const response = await fetch(`https://api.cricapi.com/v1/countries?apikey=${CRICKET_DATA_KEY}&offset=0`);
    const json = await response.json();
    if (json.status === 'success') {
      countryCache = json.data;
      return countryCache;
    }
  } catch (e) {
    console.warn("Country flags fetch failed:", e);
  }
  return [];
};

export const fetchAllMatches = async (offset: number = 0): Promise<Match[]> => {
  try {
    const response = await fetch(`https://api.cricapi.com/v1/matches?apikey=${CRICKET_DATA_KEY}&offset=${offset}`);
    const json = await response.json();
    if (json.status === 'success') {
      return json.data.map((m: any) => ({
        id: m.id,
        name: m.name,
        teams: { home: m.teams[0], away: m.teams[1] },
        tournament: m.name.split('vs')[0]?.trim() || 'International',
        format: m.matchType?.toUpperCase() || 'T20',
        status: m.status,
        startTime: m.date,
        venue: m.venue,
        score: { summary: m.status }
      }));
    }
  } catch (e) { console.error(e); }
  return [];
};

export const searchPlayers = async (query: string): Promise<Player[]> => {
  try {
    const response = await fetch(`https://api.cricapi.com/v1/players?apikey=${CRICKET_DATA_KEY}&offset=0&search=${encodeURIComponent(query)}`);
    const json = await response.json();
    if (json.status === 'success') return json.data;
  } catch (e) { console.error(e); }
  return [];
};

export const fetchPlayerDetail = async (id: string): Promise<PlayerDetail | null> => {
  try {
    const response = await fetch(`https://api.cricapi.com/v1/players_info?apikey=${CRICKET_DATA_KEY}&id=${id}`);
    const json = await response.json();
    if (json.status === 'success') return json.data;
  } catch (e) { console.error(e); }
  return null;
};

export const fetchSeriesInfo = async (id: string): Promise<Match[]> => {
  try {
    const response = await fetch(`https://api.cricapi.com/v1/series_info?apikey=${CRICKET_DATA_KEY}&id=${id}`);
    const json = await response.json();
    if (json.status === 'success') {
      return json.matchList.map((m: any) => ({
        id: m.id,
        name: m.name,
        teams: { home: m.teams[0], away: m.teams[1] },
        tournament: json.info.name,
        format: m.matchType?.toUpperCase() || 'T20',
        status: m.status,
        startTime: m.date,
        venue: m.venue
      }));
    }
  } catch (e) { console.error(e); }
  return [];
};

export const fetchSeriesList = async (searchQuery: string = ''): Promise<Series[]> => {
  try {
    const baseUrl = `https://api.cricapi.com/v1/series?apikey=${CRICKET_DATA_KEY}&offset=0`;
    const searchParam = searchQuery ? `&search=${encodeURIComponent(searchQuery)}` : '';
    const response = await fetch(`${baseUrl}${searchParam}`);
    const json = await response.json();
    if (json.status === 'success') return json.data;
  } catch (e) { console.error("Series fetch failed:", e); }
  return [];
};

export const fetchLiveMatches = async (): Promise<{ matches: Match[], sources: GroundingSource[] }> => {
  try {
    let sources: GroundingSource[] = [];
    
    const [flags, currentMatchesRaw] = await Promise.all([
      fetchFlags(),
      fetch(`https://api.cricapi.com/v1/currentMatches?apikey=${CRICKET_DATA_KEY}&offset=0`).then(r => r.json()).catch(() => null)
    ]);

    // Fallback if AI is not initialized
    if (!ai) {
      const matches: Match[] = (currentMatchesRaw?.data || []).map((m: any) => ({
        id: m.id,
        teams: { home: m.teams[0], away: m.teams[1] },
        tournament: m.name.split('vs')[0]?.trim() || 'Match',
        format: m.matchType?.toUpperCase() || 'T20',
        status: m.status,
        startTime: m.date,
        venue: m.venue,
        score: { summary: m.status }
      }));
      return { matches, sources: [] };
    }

    const searchResponse = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Search for live cricket scores globally for today. Current date: ${new Date().toDateString()}.`,
      config: { tools: [{ googleSearch: {} }] },
    });

    sources = searchResponse.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((chunk: any) => ({
      title: chunk.web?.title || 'Cricket Live Feed',
      uri: chunk.web?.uri || 'https://www.google.com/search?q=live+cricket+scores'
    })) || [];

    const countryMappingHint = flags.slice(0, 50).map(c => ({ name: c.name, flag: c.genericFlag }));

    const structurerResponse = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `
        Official Live Data: ${JSON.stringify(currentMatchesRaw?.data || [])}
        Real-time Search Results: ${searchResponse.text}
        Flag Library (Partial): ${JSON.stringify(countryMappingHint)}

        TASK: Create a unified JSON array of LIVE and UPCOMING matches. 
        - Assign flags where possible.
        - Ensure scores from 'Official Live Data' are prioritized.
      `,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              teams: {
                type: Type.OBJECT,
                properties: { home: { type: Type.STRING }, away: { type: Type.STRING }, homeFlag: { type: Type.STRING }, awayFlag: { type: Type.STRING } },
                required: ["home", "away"]
              },
              tournament: { type: Type.STRING },
              format: { type: Type.STRING },
              status: { type: Type.STRING },
              startTime: { type: Type.STRING },
              venue: { type: Type.STRING },
              score: { type: Type.OBJECT, properties: { home: { type: Type.STRING }, away: { type: Type.STRING }, summary: { type: Type.STRING } } }
            },
            required: ["id", "teams", "tournament", "format", "status", "startTime", "venue"]
          }
        }
      }
    });

    const matches: Match[] = JSON.parse(structurerResponse.text);
    return { matches, sources };
  } catch (error) {
    console.error("Critical error in Cricket Data Engine:", error);
    return { matches: [], sources: [] };
  }
};

export const analyzeMatch = async (match: Match): Promise<MatchDetails> => {
  try {
    const matchInfoResp = await fetch(`https://api.cricapi.com/v1/match_info?apikey=${CRICKET_DATA_KEY}&id=${match.id}`);
    const matchInfoJson = await matchInfoResp.json();
    const officialData = matchInfoJson.status === 'success' ? matchInfoJson.data : null;

    if (!ai) {
      return {
        matchId: match.id,
        prediction: "AI Analysis offline.",
        keyPlayers: ["Information sync pending"],
        historicalContext: "AI Analysis is currently unavailable. To enable match intelligence, a valid Gemini API Key must be provided in the host environment.",
        groundingSources: [],
        rawMatchInfo: officialData
      };
    }

    const prompt = `Perform a deep technical analysis for: ${match.teams.home} vs ${match.teams.away}.
    Match Status: ${officialData?.status || match.status}.
    Tournament: ${match.tournament}.
    Score Context: ${JSON.stringify(officialData?.score || [])}.
    Analyze team form, pitch, and outcome prediction. Be concise.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: { tools: [{ googleSearch: {} }] }
    });

    const groundingSources: GroundingSource[] = response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((chunk: any) => ({
      title: chunk.web?.title || 'Match Intel',
      uri: chunk.web?.uri || '#'
    })) || [];

    return {
      matchId: match.id,
      prediction: "Neural Sync Complete.",
      keyPlayers: ["Contextual analysis performed"],
      historicalContext: response.text,
      groundingSources,
      rawMatchInfo: officialData
    };
  } catch (error) {
    console.error("Analysis Error:", error);
    throw error;
  }
};
