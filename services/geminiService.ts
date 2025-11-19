import { GoogleGenAI, Modality, Type } from "@google/genai";
import { AspectRatio } from "../types";

// Helper to get AI instance. 
// Note: For Veo, we might need to recreate this if the key changes via the selection dialog.
const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

// --- Chat Bot (Gemini 3 Pro) ---
export const createChatSession = () => {
  const ai = getAI();
  return ai.chats.create({
    model: 'gemini-3-pro-preview',
    config: {
      systemInstruction: "You are an expert gaming assistant for the 'Game Vault' app. You know about video game history, mechanics, and culture. Keep responses concise and helpful.",
    }
  });
};

// --- General Intelligence (Gemini 2.5 Flash) ---
export const generateGameDetails = async (gameTitle: string) => {
  const ai = getAI();
  const prompt = `Provide a short description, release year, and primary genre for the video game "${gameTitle}". Return JSON only.`;
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            description: { type: Type.STRING },
            releaseYear: { type: Type.STRING },
            genre: { type: Type.STRING },
          }
        }
      }
    });
    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.error("Error generating game details:", error);
    return { description: "Could not fetch details.", releaseYear: "Unknown", genre: "Unknown" };
  }
};

// --- Image Generation (Imagen 4) ---
export const generateGameCover = async (prompt: string, aspectRatio: AspectRatio) => {
  const ai = getAI();
  try {
    const response = await ai.models.generateImages({
      model: 'imagen-4.0-generate-001',
      prompt: prompt,
      config: {
        numberOfImages: 1,
        outputMimeType: 'image/jpeg',
        aspectRatio: aspectRatio,
      },
    });
    
    const base64ImageBytes = response.generatedImages?.[0]?.image?.imageBytes;
    if (base64ImageBytes) {
      return `data:image/jpeg;base64,${base64ImageBytes}`;
    }
    throw new Error("No image generated");
  } catch (error) {
    console.error("Imagen error:", error);
    throw error;
  }
};

// --- Image Editing (Nano Banana / Flash Image) ---
export const editGameImage = async (base64Image: string, prompt: string) => {
  const ai = getAI();
  // Strip header if present
  const data = base64Image.split(',')[1] || base64Image;
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: data,
              mimeType: 'image/png', // Assuming PNG for simplicity, or detect from header
            },
          },
          { text: prompt },
        ],
      },
      config: {
        responseModalities: [Modality.IMAGE],
      },
    });

    const part = response.candidates?.[0]?.content?.parts?.[0];
    if (part?.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
    throw new Error("No edited image returned");
  } catch (error) {
    console.error("Image editing error:", error);
    throw error;
  }
};

// --- Video Generation (Veo) ---
export const generateGameVideo = async (
  prompt: string, 
  base64Image: string | null, 
  aspectRatio: '16:9' | '9:16'
) => {
  // Always create a NEW instance to ensure we pick up the key if it was just selected
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  let operation;
  
  try {
    const config = {
      numberOfVideos: 1,
      resolution: '720p', // Standard for preview
      aspectRatio: aspectRatio,
    };

    if (base64Image) {
      // Image-to-Video
      const data = base64Image.split(',')[1] || base64Image;
      operation = await ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt: prompt || "Animate this scene naturally",
        image: {
          imageBytes: data,
          mimeType: 'image/png', // Assuming PNG/JPEG compatible
        },
        config: config as any,
      });
    } else {
      // Text-to-Video
      operation = await ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt: prompt,
        config: config as any,
      });
    }

    // Poll for completion
    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 5000)); // Poll every 5s
      operation = await ai.operations.getVideosOperation({ operation: operation });
    }

    const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!videoUri) throw new Error("No video URI returned");

    // Fetch the actual video bytes
    const videoRes = await fetch(`${videoUri}&key=${process.env.API_KEY}`);
    if (!videoRes.ok) throw new Error("Failed to download video content");
    
    const blob = await videoRes.blob();
    return URL.createObjectURL(blob);

  } catch (error) {
    console.error("Veo error:", error);
    throw error;
  }
};
