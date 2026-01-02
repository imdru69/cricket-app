
import { GoogleGenAI, Type } from "@google/genai";
import { Match, MatchDetails, GroundingSource, Series, Player, PlayerDetail } from "../types";

const CRICKET_DATA_KEY = '70e2af2c-6927-4e30-8f3c-42df4775bc6f';

const getApiKey = (): string => {
  try {
    if (typeof process !== 'undefined' && process.env && process.env.API_KEY) {
      return process.env.API_KEY;
    }
  } catch (e) {}
  return '';
};

// Singleton AI Client
let aiInstance: GoogleGenAI | null = null;
const getAi = () => {
  if (aiInstance) return aiInstance;
  const key = getApiKey();
  if (!key) return null;
  try {
    aiInstance = new GoogleGenAI({ apiKey: key });
    return aiInstance;
  } catch (e) {
    console.warn("AI engine failed to boot. Running in fallback mode.");
    return null;
  }
};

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
    console.warn("Flag telemetry failed.");
  }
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
  } catch (e) { console.error("Series sync failed."); }
  return [];
};

export const fetchLiveMatches = async (): Promise<{ matches: Match[], sources: GroundingSource[] }> => {
  try {
    const [flags, currentMatchesRaw] = await Promise.all([
      fetchFlags(),
      fetch(`https://api.cricapi.com/v1/currentMatches?apikey=${CRICKET_DATA_KEY}&offset=0`).then(r => r.json()).catch(() => null)
    ]);

    const ai = getAi();
    if (!ai) {
      // Fallback Data Mapping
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
      contents: `Current global live cricket status for ${new Date().toDateString()}. Use search grounding.`,
      config: { tools: [{ googleSearch: {} }] },
    });

    const sources = searchResponse.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((chunk: any) => ({
      title: chunk.web?.title || 'Cricket Intelligence',
      uri: chunk.web?.uri || '#'
    })) || [];

    const structurerResponse = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Structure this cricket data into valid JSON: ${JSON.stringify(currentMatchesRaw?.data || [])} and search results: ${searchResponse.text}`,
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
                properties: { 
                  home: { type: Type.STRING }, 
                  away: { type: Type.STRING },
                  homeFlag: { type: Type.STRING },
                  awayFlag: { type: Type.STRING }
                },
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

    return { matches: JSON.parse(structurerResponse.text), sources };
  } catch (error) {
    console.error("Critical core failure:", error);
    return { matches: [], sources: [] };
  }
};

export const analyzeMatch = async (match: Match): Promise<MatchDetails> => {
  try {
    const matchInfoResp = await fetch(`https://api.cricapi.com/v1/match_info?apikey=${CRICKET_DATA_KEY}&id=${match.id}`);
    const matchInfoJson = await matchInfoResp.json();
    const officialData = matchInfoJson.status === 'success' ? matchInfoJson.data : null;

    const ai = getAi();
    if (!ai) {
      return {
        matchId: match.id,
        prediction: "AI Engine Offline",
        keyPlayers: ["Limited Metadata"],
        historicalContext: "Connect a valid API key to enable Neural Analysis for this match.",
        groundingSources: [],
        rawMatchInfo: officialData
      };
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Deep analysis for ${match.teams.home} vs ${match.teams.away} (${match.tournament}). Context: ${JSON.stringify(officialData?.score || [])}`,
      config: { tools: [{ googleSearch: {} }] }
    });

    return {
      matchId: match.id,
      prediction: "Neural Analysis Complete",
      keyPlayers: ["Aggregated Stats Applied"],
      historicalContext: response.text,
      groundingSources: response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((c: any) => ({ title: c.web?.title || 'Intel', uri: c.web?.uri || '#' })) || [],
      rawMatchInfo: officialData
    };
  } catch (e) {
    throw e;
  }
};
