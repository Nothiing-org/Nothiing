
import { GoogleGenAI } from "@google/genai";
import { UserProfile } from "../types";

export const geminiService = {
  getPrivacyAudit: async (user: UserProfile): Promise<string> => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const prompt = `Analyze: ${user.username}, mode: ${user.isAnonymous}. 3 specific ghost-mode tips. Brief, professional, cyberpunk. Bullets only.`;
    try {
      const response = await ai.models.generateContent({ model: 'gemini-3-flash-preview', contents: prompt });
      return response.text || "Encryption active.";
    } catch (error) { return "Protocol remains engaged."; }
  },

  generateAIImage: async (prompt: string): Promise<string | null> => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: { parts: [{ text: `High-fidelity secure mask. Prompt: ${prompt}.` }] },
        config: { imageConfig: { aspectRatio: "1:1" } }
      });
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
      return null;
    } catch (error) { return null; }
  },

  getExperienceAlignment: async (vibe: string): Promise<{ accentColor: string; bio: string; theme: 'light' | 'dark' }> => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const prompt = `Based on the user vibe "${vibe}", suggest a UI config. Return JSON only: { "accentColor": "hex", "bio": "short cryptic bio", "theme": "light" or "dark" }. Colors: choose from blue (#3b82f6), purple (#8b5cf6), emerald (#10b981), orange (#f97316), or slate (#64748b).`;
    try {
      const response = await ai.models.generateContent({ model: 'gemini-3-flash-preview', contents: prompt, config: { responseMimeType: "application/json" } });
      return JSON.parse(response.text || '{}');
    } catch (e) {
      return { accentColor: '#3b82f6', bio: 'Privacy advocate.', theme: 'dark' };
    }
  }
};
