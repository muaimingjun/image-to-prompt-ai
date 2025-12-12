import { GoogleGenAI, Type, Schema } from "@google/genai";
import { PromptResult, ModelType, LLMModel, ImageGenModel } from "../types";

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
      **Target Model: Sora (OpenAI) / High-End Video Generation**
      
      **Prompt Structure Options:**
      1. **Storyboard Mode (Preferred for complex sequences)**:
         - Use when the input video has cuts, scene changes, or complex transitions.
         - Format: \`[Duration] Description\`
         - **Total Duration Specs**: Target exactly **10s**, **15s**, or **25s** total.
         - Example:
           [5.0s] Opening: Wide shot of a busy futuristic city street, camera pans down.
           [5.0s] Transition: A cybernetic cat jumps from a rooftop, landing gracefully.
           
      2. **Narrative Mode (Default for continuous shots)**:
         - Use natural language to describe a single continuous scene.
         - Example: "A cinematic drone shot flying through a canyon at sunset..."

      **Mandatory Elements**:
      - **Cinematography**: Camera movement (dolly, truck, pan), lens choices (wide angle, macro), and perspective.
      - **Lighting**: Time of day, light quality (hard, soft, volumetric), shadows.
      - **Physics & Motion**: Describe how objects move, weight, momentum, and fluid dynamics.
      - **Tone**: Professional and objective.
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
  
  const constraints = `
  **Constraints:**
  - Express accurately and precisely.
  - Do NOT artificially limit the character count. The prompt should be as long as necessary to be accurate and comprehensive.
  - Prioritize detail and adherence to the visual content.
  `;

  return `${BASE_SYSTEM_INSTRUCTION}
  
  ${specificInstruction}

  ${langInstruction}
  ${constraints}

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
  apiKey?: string,
  customNegativePrompt?: string,
  llmModel: LLMModel = 'gemini-2.5-flash'
): Promise<PromptResult> => {
  try {
    const key = apiKey || process.env.API_KEY;
    if (!key) {
      throw new Error("API Key is missing. Please set your Google Gemini API Key.");
    }

    const ai = new GoogleGenAI({ apiKey: key });
    
    let textPrompt = `Analyze this image and generate a prompt in ${LANGUAGE_NAMES[language] || 'English'}.`;
    if (customNegativePrompt && customNegativePrompt.trim().length > 0) {
      textPrompt += ` The user also wants to ensure the following elements are excluded or negatively prompted: "${customNegativePrompt}". Incorporate these constraints into the 'negative_prompt' field where applicable.`;
    }

    const response = await ai.models.generateContent({
      model: llmModel,
      contents: {
        parts: [
          { text: textPrompt },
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
  apiKey?: string,
  customNegativePrompt?: string,
  llmModel: LLMModel = 'gemini-2.5-flash'
): Promise<PromptResult> => {
  try {
    const key = apiKey || process.env.API_KEY;
    if (!key) {
      throw new Error("API Key is missing. Please set your Google Gemini API Key.");
    }

    const ai = new GoogleGenAI({ apiKey: key });
    
    let textPrompt = `You are a professional cinematographer and prompt engineer. Analyze this video frame-by-frame. 
    Generate a highly detailed prompt optimized for Sora.
    Language: ${LANGUAGE_NAMES[language] || 'English'}.
    
    If the video contains distinct scenes or cuts, use the Storyboard Format ([Duration] Description).
    If it is a single continuous shot, use the Narrative Mode.
    `;
    
    if (customNegativePrompt && customNegativePrompt.trim().length > 0) {
      textPrompt += ` The user also wants to ensure the following elements are excluded/avoided: "${customNegativePrompt}".`;
    }

    // Using gemini-2.5-flash which supports multimodal inputs (video)
    const response = await ai.models.generateContent({
      model: llmModel, // Warning: Gemini 3 Pro might support video differently, but for now assuming compatible interface for 2.5
      contents: {
        parts: [
          { text: textPrompt },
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
  apiKey?: string,
  language: string = 'zh',
  llmModel: LLMModel = 'gemini-2.5-flash'
): Promise<string> => {
   try {
    const key = apiKey || process.env.API_KEY;
    if (!key) {
      throw new Error("API Key is missing. Please set your Google Gemini API Key.");
    }

    const ai = new GoogleGenAI({ apiKey: key });
    const targetLanguage = LANGUAGE_NAMES[language] || 'Simplified Chinese';
    
    const response = await ai.models.generateContent({
      model: llmModel,
      contents: {
        parts: [
          { text: `Expand the following idea into a high-quality text-to-image prompt suitable for Stable Diffusion or Midjourney. 
          
          Input Idea: "${inputIdea}"
          
          Requirements:
          1. Provide ONLY the final prompt text.
          2. Include details about subject, lighting, medium (e.g. photography, illustration), style, and quality boosters (e.g. 8k, masterpiece).
          3. Write the prompt in ${targetLanguage}.
          4. Ensure the expression is accurate, detailed, and visually evocative.
          5. NO strict character limit, but keep it focused and useful.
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

export const generateDouyinPlan = async (
  niche: string,
  element: string,
  targetAudience: string,
  apiKey?: string,
  language: string = 'zh',
  llmModel: LLMModel = 'gemini-2.5-flash'
): Promise<string> => {
  try {
    const key = apiKey || process.env.API_KEY;
    if (!key) throw new Error("API Key is missing.");

    const ai = new GoogleGenAI({ apiKey: key });
    
    const prompt = `
    Input Details:
    - 赛道 (Niche): ${niche}
    - 核心元素 (Core Element): ${element}
    - 目标人群 (Target Audience): ${targetAudience}
    
    Output Language: Simplified Chinese (简体中文)
    `;

    const systemInstruction = `
    你是一位**抖音运营专家**和**爆款内容策划师**，专注于**“抖音玩法合伙人计划”**（Douyin Gameplay Partner Program）。
    
    **核心目标**：设计一个**高跟拍率、易模仿、传播性强**的玩法方案。
    “玩法”的核心在于**让别人玩**，而不仅仅是让别人看。必须具备低门槛、强互动、模板化的特点。
    
    **输出结构（必须遵循 Markdown 格式）**：
    
    # 🚀 玩法方案主题：[更有吸引力的标题]
    
    ## 1. 💡 爆款逻辑拆解
    - **跟拍驱动力**：为什么普通用户愿意拍同款？（如：简单好看、蹭热点、反差巨大、表达情绪）
    - **易模仿性**：操作门槛评估（越低越好）。
    - **核心钩子**：BGM卡点、特定特效、或固定文案格式。
    
    ## 2. 🎬 内容策划与脚本
    - **视频时长**：建议 7-15秒。
    - **画面构成**：
      - [0-2s] 黄金前三秒：吸睛动作或视觉冲击。
      - [3s-End] 玩法展示：核心动作/变装/特效展示。
    - **BGM建议**：[具体风格或卡点要求]
    - **拍摄道具/准备**：[列出简单的道具]
    
    ## 3. 💬 互动与文案设计
    - **视频标题**：3个爆款备选标题（包含悬念或引导）。
    - **评论区引导**：如何制造“神评”或引导用户艾特好友。
    - **专属话题**：#话题1 #话题2
    
    ## 4. 📈 营销推广全案
    - **发布时间**：最佳发布时段建议。
    - **冷启动策略**：前30分钟怎么做数据（如找亲友发弹幕、评论）。
    - **dou+投放建议**：如果投放，选择什么人群标签？
    `;

    const response = await ai.models.generateContent({
      model: llmModel,
      contents: { parts: [{ text: prompt }] },
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.8, // Slightly creative
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response text.");
    return text.trim();

  } catch (error: any) {
    console.error("Douyin Plan Error:", error);
    throw new Error(error.message || "Plan generation failed.");
  }
}

export const generateImageFromPrompt = async (
  prompt: string,
  aspectRatio: string, // "1:1", "3:4", "4:3", "9:16", "16:9"
  resolution: string, // "1K", "2K"
  apiKey?: string,
  model: ImageGenModel = 'gemini-3-pro-image-preview',
  referenceImage?: { data: string; mimeType: string } // Support for Image-to-Image
): Promise<string> => {
  try {
    const key = apiKey || process.env.API_KEY;
    if (!key) {
      throw new Error("API Key is missing. Please set your Google Gemini API Key.");
    }

    const ai = new GoogleGenAI({ apiKey: key });

    // Handle Imagen Model
    if (model === 'imagen-4.0-generate-001') {
       // Imagen 3 Image Generation
       // Note: Imagen typically doesn't support reference images in the same way via this simple SDK call yet for simple prompt generation
       // If reference image is present, we might want to warn or skip, but let's just use prompt for now unless specifically handled.
       const response = await ai.models.generateImages({
          model: model,
          prompt: prompt,
          config: {
            numberOfImages: 1,
            aspectRatio: aspectRatio,
            outputMimeType: 'image/jpeg' 
          }
       });
       const base64 = response.generatedImages?.[0]?.image?.imageBytes;
       if (!base64) throw new Error("No image generated from Imagen.");
       return `data:image/jpeg;base64,${base64}`;
    } 
    
    // Handle Gemini Models (2.5 Flash Image, 3 Pro Image)
    const imageConfig: any = {
      aspectRatio: aspectRatio,
    };
    
    // imageSize is only supported by gemini-3-pro-image-preview
    if (model === 'gemini-3-pro-image-preview') {
      imageConfig.imageSize = resolution;
    }

    const parts: any[] = [{ text: prompt }];

    // If reference image exists, add it to parts
    if (referenceImage) {
      parts.push({
        inlineData: {
          mimeType: referenceImage.mimeType,
          data: referenceImage.data
        }
      });
    }

    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: parts,
      },
      config: {
        imageConfig: imageConfig
      },
    });

    // Extract image part
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        const base64EncodeString: string = part.inlineData.data;
        return `data:image/png;base64,${base64EncodeString}`;
      }
    }
    
    throw new Error("No image data received in response.");
  } catch (error: any) {
    console.error("Gemini API Error (Image Gen):", error);
    
    // Extract message from various potential error structures
    let msg = error.message || "";
    if (error.statusDetails && error.statusDetails.length > 0) {
      // Sometimes errors come as objects inside statusDetails
      msg += " " + JSON.stringify(error.statusDetails);
    }
    
    // Robust 403 / Permission handling
    if (msg.includes("403") || msg.includes("PERMISSION_DENIED") || error.code === 403) {
      throw new Error(`Permission Denied (403): Your API Key does not have access to '${model}'. Please try selecting 'Gemini 2.5 Flash' which is usually free.`);
    }
    
    throw new Error(msg || "Image generation failed.");
  }
}