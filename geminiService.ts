
import { GoogleGenAI, Type } from "@google/genai";
import { DriverHistory } from "./types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function fetchDriverStats(driverName: string): Promise<DriverHistory> {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Generate a detailed year-by-year Formula 1 performance summary for ${driverName}. Include points, wins, podiums, team names, and final championship rank for every season of their career until the end of 2024. Also provide a one-sentence summary of their career highlights.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          driverName: { type: Type.STRING },
          summary: { type: Type.STRING },
          stats: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                season: { type: Type.INTEGER },
                wins: { type: Type.INTEGER },
                points: { type: Type.NUMBER },
                podiums: { type: Type.INTEGER },
                team: { type: Type.STRING },
                rank: { type: Type.INTEGER }
              },
              required: ["season", "wins", "points", "podiums", "team", "rank"]
            }
          }
        },
        required: ["driverName", "summary", "stats"]
      }
    }
  });

  return JSON.parse(response.text.trim()) as DriverHistory;
}
