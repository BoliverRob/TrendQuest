
import { GoogleGenAI, GenerateContentResponse, Type } from "@google/genai";
import { KeywordResult, GroundingSource, SearchPlatform, VideoOptimizationResult, OptimizationObjective } from "../types";
import { SYSTEM_PROMPT, VIDEO_SYSTEM_PROMPT } from "../constants";

export const analyzeKeywords = async (
  keyword: string,
  country: string,
  platform: SearchPlatform
): Promise<{ results: KeywordResult[]; sources: GroundingSource[] }> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const prompt = `Pesquise as BUSCAS REAIS para "${keyword}" em ${country} no ${platform}. 
  Identifique os 10 termos mais buscados em 2024/2025. 
  Explique com exemplos práticos como usar cada termo.`;

  const response: GenerateContentResponse = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      systemInstruction: SYSTEM_PROMPT,
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            term: { type: Type.STRING },
            type: { type: Type.STRING, enum: ['Short Tail', 'Long Tail'] },
            platform: { type: Type.STRING },
            popularityRank: { type: Type.NUMBER },
            searchVolume: { type: Type.STRING, enum: ['High', 'Medium', 'Low'] },
            trendStatus: { type: Type.STRING, enum: ['Rising', 'Stable', 'Breakout', 'Declining'] },
            intent: { type: Type.STRING, enum: ['Informational', 'Transactional', 'Commercial', 'Navigational'] },
            description: { type: Type.STRING }
          },
          required: ['term', 'type', 'popularityRank', 'searchVolume', 'intent']
        }
      }
    },
  });

  const results = JSON.parse(response.text.trim());
  const sources = (response.candidates?.[0]?.groundingMetadata?.groundingChunks || [])
    .filter((c: any) => c.web)
    .map((c: any) => ({ title: c.web.title, uri: c.web.uri }));

  return { results, sources };
};

export const optimizeVideoContent = async (
  content: string,
  country: string,
  language: string,
  objective: OptimizationObjective,
  titleIdea?: string
): Promise<{ results: VideoOptimizationResult; sources: GroundingSource[] }> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `FAÇA UMA PESQUISA DE MERCADO PROFUNDA no YouTube em ${country}.
  
  CONTEÚDO:
  - Ideia do Vídeo: "${content.substring(0, 800)}"
  - TÍTULO QUE O USUÁRIO SUGERIU: "${titleIdea || 'Nenhum'}"
  
  TAREFAS:
  1. Avalie o título do usuário. Use Grounding para ver se esse tema está em alta agora.
  2. Dê exemplos de como melhorar esse título usando Copyright com IA.
  3. Sugira tags que incluem ferramentas como Canva e Leonardo AI, além de autoridades do nicho.
  4. Entregue um "Pulo do Gato" extra que ninguém esperava.`;

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: VIDEO_SYSTEM_PROMPT,
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
      },
    });

    const results: VideoOptimizationResult = JSON.parse(response.text.trim());
    const sources: GroundingSource[] = (response.candidates?.[0]?.groundingMetadata?.groundingChunks || [])
      .filter((chunk: any) => chunk.web)
      .map((chunk: any) => ({
        title: chunk.web.title || 'Referência',
        uri: chunk.web.uri
      }));

    return { results, sources };
  } catch (error) {
    console.error("Video Optimization Error:", error);
    throw error;
  }
};
