import { GoogleGenAI } from "@google/genai";
import { SYSTEM_INSTRUCTION_BASE, EXPERT_PROMPTS } from '../constants';
import { ExpertType, UploadedFile } from '../types';

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) throw new Error("API Key not found. Please checks your environment configuration.");
  return new GoogleGenAI({ apiKey });
};

export const generateResponse = async (
  modelName: string,
  prompt: string,
  temperature: number,
  expertType?: ExpertType,
  file?: UploadedFile | null,
  enableSearch: boolean = false,
  systemInstructionOverride?: string
) => {
  const ai = getClient();
  
  let systemInstruction = systemInstructionOverride || SYSTEM_INSTRUCTION_BASE;
  if (expertType) {
    systemInstruction += `\n\nSpecific Role: ${EXPERT_PROMPTS[expertType]}`;
  }

  // Strictly define tools. If empty, MUST be undefined to avoid RPC errors on some models.
  const tools = enableSearch ? [{ googleSearch: {} }] : undefined;

  const contents = [];
  
  if (file) {
    contents.push({
      role: 'user',
      parts: [
        {
          inlineData: {
            mimeType: file.mimeType,
            data: file.data
          }
        },
        { text: prompt }
      ]
    });
  } else {
    contents.push({ role: 'user', parts: [{ text: prompt }] });
  }

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: contents as any,
      config: {
        temperature,
        systemInstruction,
        tools: tools, 
      }
    });

    const text = response.text || "";
    
    // Extract search grounding if available
    let sources: string[] = [];
    if (response.candidates?.[0]?.groundingMetadata?.groundingChunks) {
      const chunks = response.candidates[0].groundingMetadata.groundingChunks;
      chunks.forEach((chunk: any) => {
         if (chunk.web?.uri) {
           sources.push(chunk.web.uri);
         }
      });
    }

    return { text, sources: Array.from(new Set(sources)) };

  } catch (error: any) {
    console.error("GenAI Error:", error);
    
    let errorMessage = error.message || "Unknown error occurred";
    
    // Attempt to parse nested JSON error message which is common in RPC failures
    try {
      const match = errorMessage.match(/(\{.*\})/);
      if (match) {
        const jsonError = JSON.parse(match[1]);
        if (jsonError.error && jsonError.error.message) {
          errorMessage = jsonError.error.message;
        }
      }
    } catch (e) {
      // Failed to parse, stick to original
    }

    throw new Error(errorMessage);
  }
};

export const generateStepExplanation = async (
  modelName: string,
  previousQuestion: string,
  previousAnswer: string
) => {
  const ai = getClient();
  const prompt = `
    Based on the following Question and Answer, provide a detailed, step-by-step breakdown of the logic, math, or reasoning used.
    
    Question: ${previousQuestion}
    Answer: ${previousAnswer}
    
    Output Format:
    Step 1: ...
    Step 2: ...
    ...
    Conclusion: ...
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: { role: 'user', parts: [{ text: prompt }] },
      config: {
        systemInstruction: SYSTEM_INSTRUCTION_BASE,
      }
    });
    return response.text;
  } catch (error: any) {
     console.error("Step Gen Error", error);
     throw new Error("Could not generate steps. Please try again.");
  }
};

export const generateImage = async (prompt: string) => {
  const ai = getClient();
  try {
    // Note: Search tools are generally not compatible with the image generation model directly in this SDK version
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts: [{ text: prompt }] },
    });
    
    const parts = response.candidates?.[0]?.content?.parts;
    if (!parts) throw new Error("No image generated");

    for (const part of parts) {
      if (part.inlineData && part.inlineData.data) {
         return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
    throw new Error("Model returned text instead of image");
  } catch (error: any) {
    throw new Error(error.message || "Image generation failed");
  }
};
