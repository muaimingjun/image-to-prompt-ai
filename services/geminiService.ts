import { GoogleGenAI, Type, Schema } from "@google/genai";
import { PromptResult, ModelType } from "../types";

const BASE_SYSTEM_INSTRUCTION = `
You are an expert AI Prompt Engineer. Your task is to analyze inputs and generate high-quality text-to-image or text-to-video prompts.
`;

const LANGUAGE_NAMES: Record<string, string> = {
  'en': 'English',
  'es': 'Spanish',
  'fr': 'French',
  'de': 'German',
  'zh': 'Simplified Chinese',
  'zh-TW': 'Traditional Chinese',
  'ko': 'Korean',
  'ru': 'Russian',
  'ja': 'Japanese',
  'it': 'Italian',
  'pt': 'Portuguese',
  'ar': 'Arabic',
  'hi': 'Hindi',
  'tr': 'Turkish',
  'vi': 'Vietnamese',
  'id': 'Indonesian',
};

const getSystemInstruction = (modelType: ModelType | 'sora', languageCode: string) => {
  let specificInstruction = "";
  const targetLanguage = LANGUAGE_NAMES[languageCode] || 'English';
  
  switch (modelType) {
    case 'flux':
      specificInstruction = `
      **Target Model: FLUX.1**
      - Style: Natural language, descriptive, concise.
      - Avoid: Overly tagged lists. Use full sentences describing the scene naturally.
      - Focus: Textures, lighting realism, composition.
      `;
      break;
    case 'midjourney':
      specificInstruction = `
      **Target Model: Midjourney v6**
      - Style: Artistic, evocative, comma-separated phrases.
      - Syntax: End with "--v 6.0 --ar 3:2" (assume landscape) or appropriate aspect ratio.
      - Focus: Lighting, atmosphere, camera lens (e.g., 35mm, f/1.8), artistic references.
      `;
      break;
    case 'sd':
      specificInstruction = `
      **Target Model: Stable Diffusion XL (SDXL)**
      - Style: Danbooru-tag style / comma-separated keywords.
      - Syntax: Use weights if necessary (e.g., (masterpiece:1.2)).
      - Structure: Subject, style, artist, medium, background, lighting, quality boosters.
      `;
      break;
    case 'sora':
      specificInstruction = `
      **Target Model: Sora (Video Generation)**
      - Task: Analyze the input video and generate a detailed text-to-video prompt to recreate it.
      - Style: Highly descriptive, narrative flow, focusing on motion and temporal changes.
      - Structure:
        1. Main Subject & Action: What is happening? Who is doing what?
        2. Environment & Background: Where is it taking place?
        3. Camera Movement: Drone shot, dolly zoom, tracking shot, static, etc.
        4. Lighting & Atmosphere: Cinematic, golden hour, neon, cyberpunk, etc.
        5. Visual Details: Clothing, textures, colors.
      - IMPORTANT: Describe the *movement* and *flow* of the video clearly.
      `;
      break;
    case 'general':
    default:
      specificInstruction = `
      **Target Model: General / DALL-E 3**
      - Style: Detailed natural language description.
      - Focus: Semantic accuracy and visual clarity.
      `;
      break;
  }

  const langInstruction = `IMPORTANT: The 'prompt' field MUST be written in ${targetLanguage}. Translate all visual descriptions, technical terms, and styles into natural sounding ${targetLanguage}.`;

  return `${BASE_SYSTEM_INSTRUCTION}
  
  ${specificInstruction}

  ${langInstruction}

  **Output Rules:**
  - **prompt**: The optimized prompt for the selected model (${targetLanguage}).
  - **negative_prompt**: Common negative embeddings for this style (English) - Optional for Video.
  - **tags**: Key elements (English).
  - **description**: Short summary (English).
  - **description_zh**: Short summary (MUST be in Simplified Chinese / 简体中文).
  - **art_style**: Detected style (English).
  - **medium**: Detected medium (English).
  
  Return JSON.
  `;
};

const responseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    prompt: { type: Type.STRING },
    negative_prompt: { type: Type.STRING },
    tags: { type: Type.ARRAY, items: { type: Type.STRING } },
    description: { type: Type.STRING },
    description_zh: { type: Type.STRING, description: "Summary in Simplified Chinese (简体中文)" },
    art_style: { type: Type.STRING },
    medium: { type: Type.STRING },
  },
  required: ["prompt", "description_zh", "description", "tags"],
};

export const generatePromptFromImage = async (
  base64Image: string,
  mimeType: string,
  modelType: ModelType = 'general',
  language: string = 'en',
  apiKey?: string
): Promise<PromptResult> => {
  try {
    const key = apiKey || process.env.API_KEY;
    if (!key) {
      throw new Error("API Key is missing. Please set your Google Gemini API Key.");
    }

    const ai = new GoogleGenAI({ apiKey: key });
    
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          { text: `Analyze this image and generate a prompt in ${LANGUAGE_NAMES[language] || 'English'}.` },
          { inlineData: { data: base64Image, mimeType: mimeType } },
        ],
      },
      config: {
        systemInstruction: getSystemInstruction(modelType, language),
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.4,
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response text.");

    return JSON.parse(text) as PromptResult;
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    throw new Error(error.message || "Image analysis failed.");
  }
};

export const generatePromptFromVideo = async (
  base64Video: string,
  mimeType: string,
  language: string = 'en',
  apiKey?: string
): Promise<PromptResult> => {
  try {
    const key = apiKey || process.env.API_KEY;
    if (!key) {
      throw new Error("API Key is missing. Please set your Google Gemini API Key.");
    }

    const ai = new GoogleGenAI({ apiKey: key });
    
    // Using gemini-2.5-flash which supports multimodal inputs (video)
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          { text: `Analyze this video and generate a Sora-optimized prompt in ${LANGUAGE_NAMES[language] || 'English'}. Focus on camera movement, physics, and detailed scene description.` },
          { inlineData: { data: base64Video, mimeType: mimeType } },
        ],
      },
      config: {
        systemInstruction: getSystemInstruction('sora', language),
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.4,
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response text.");

    return JSON.parse(text) as PromptResult;
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    throw new Error(error.message || "Video analysis failed. The video might be too large or the format is unsupported.");
  }
};

export const generatePromptFromText = async (
  inputIdea: string,
  apiKey?: string
): Promise<string> => {
   try {
    const key = apiKey || process.env.API_KEY;
    if (!key) {
      throw new Error("API Key is missing. Please set your Google Gemini API Key.");
    }

    const ai = new GoogleGenAI({ apiKey: key });
    
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          { text: `Expand the following short idea into a highly detailed, high-quality text-to-image prompt suitable for Stable Diffusion or Midjourney. 
          
          Input Idea: "${inputIdea}"
          
          Requirements:
          1. Provide ONLY the final prompt text.
          2. Include details about subject, lighting, medium (e.g. photography, illustration), style, and quality boosters (e.g. 8k, masterpiece).
          3. Write the prompt in English.
          ` },
        ],
      },
      config: {
        temperature: 0.7,
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response text.");

    return text.trim();
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    throw new Error(error.message || "Text expansion failed.");
  }
}