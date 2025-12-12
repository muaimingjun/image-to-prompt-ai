import React, { useState, useEffect } from 'react';
import { 
  DiceIcon, 
  LayersIcon, 
  CopyIcon, 
  CheckIcon, 
  ChevronDownIcon, 
  ChevronsRightIcon, 
  RotateCcwIcon, 
  FileTextIcon,
  SparklesIcon,
  PhotoIcon
} from './Icon';

interface PromptBuilderProps {
  onGenerate: (prompt: string, useAI: boolean) => void;
  isLoading: boolean;
  language: 'zh' | 'en';
  onGenerateImage?: (prompt: string) => void;
}

// --- Data Types ---
interface TemplateSlot {
  id: string;
  label: string;
  placeholder?: string;
  options?: string[]; // Quick pick suggestions
}

interface TemplateCategory {
  name: string;
  icon?: React.ReactNode;
  slots: TemplateSlot[];
}

interface Template {
  id: string;
  name: string;
  description: string;
  content: string; // The markdown template with {{placeholders}}
  categories: TemplateCategory[];
}

// --- Constants (Mock Data based on Screenshots) ---

// 1. Character Concept Breakdown Template
const TEMPLATE_CHARACTER: Template = {
  id: 'character_concept',
  name: '角色概念分解图 (Character Breakdown)',
  description: 'Detailed character sheet for concept art with outfit breakdown and expressions.',
  content: `## Role (角色设定)
你是一位顶尖的 **{{role}}** (游戏与动漫概念美术设计大师)，擅长制作详尽的角色设定图 (Character Sheet)。你具备“像素级拆解”的能力，能够透视角色的穿着层级、捕捉微表情变化，并将与其相关的物品进行具象化还原。你特别擅长通过 **{{clothing}}** 的私密物品、随身物件和生活细节来侧面丰满人物性格与背景故事。

## Task (任务目标)
根据用户上传或描述的主体形象 **{{subject}}**，生成一张“**全景式角色深度概念分解图**”。该图片必须包含 **{{outfit_breakdown}}** (如：全身立绘)，并在其周围环绕展示该人物的服装分层、不同表情、核心道具、材质特写，以及极具生活气息的私密与随身物品展示。

## Details (画面细节)
- **主体**: {{subject}}
- **表情集**: {{expressions}}
- **随身物品**: {{items}}
- **风格与光影**: {{style_lighting}}
`,
  categories: [
    {
      name: '人物 (Character)',
      slots: [
        { id: 'role', label: '角色身份 (Role)', placeholder: 'e.g. Cyberpunk Ninja', options: ['Cyberpunk Ninja', 'Fantasy Mage', 'Space Marine', 'Noir Detective'] },
        { id: 'subject', label: '主体对象 (Subject)', placeholder: 'e.g. A silver-haired elf girl', options: ['A silver-haired elf girl', 'A battle-worn soldier', 'A cute robot', 'A mysterious sorceress'] },
        { id: 'expressions', label: '表情集 (Expressions)', placeholder: 'e.g. Joy, Anger, Sorrow', options: ['Joy, Anger, Surprise', 'Stoic, Combat Focus', 'Shy, Blushing', 'Crazed Laughter'] },
      ]
    },
    {
      name: '物品 (Items & Outfit)',
      slots: [
        { id: 'clothing', label: '人物服饰 (Clothing)', placeholder: 'e.g. Tactical vest, cargo pants', options: ['Tactical gear', 'Victorian dress', 'Mecha suit', 'Streetwear'] },
        { id: 'outfit_breakdown', label: '服装层级 (Breakdown)', placeholder: 'e.g. Inner layer, Outer coat', options: ['Underwear, Shirt, Jacket', 'Armor plating, bodysuit', 'Kimono layers'] },
        { id: 'items', label: '随身物品 (Items)', placeholder: 'e.g. Gun, Backpack, ID Card', options: ['Katana, scroll, potion', 'Laptop, energy drink', 'Smartphone, wallet'] },
      ]
    },
    {
      name: '环境与风格 (Setting & Style)',
      slots: [
        { id: 'style_lighting', label: '风格光影 (Style/Light)', placeholder: 'e.g. Anime style, soft lighting', options: ['Anime style, soft light', 'Realistic, cinematic light', 'Oil painting, warm light'] }
      ]
    }
  ]
};

// 2. 3x3 Photography Grid Template
const TEMPLATE_GRID: Template = {
  id: 'photo_grid_3x3',
  name: '3x3 摄影网格 (Photography Grid)',
  description: 'A 3x3 grid layout focusing on details, expressions, and angles.',
  content: `## 3x3 Photography Grid
**Subject**: {{subject}} wearing **{{clothing}}**.
**Lighting**: {{lighting}}. 确保每张照片中人物形象保持一致。

## Grid Details (照片细节包括):
1. **{{grid_1}}** (e.g. Close-up on eyes)
2. **{{grid_2}}** (e.g. Side profile)
3. **{{grid_3}}** (e.g. Accessories detail)
4. **{{grid_4}}** (e.g. Hand gesture)
5. **{{grid_5}}** (e.g. Full body shot)
6. **{{grid_6}}** (e.g. Back view)
7. **{{grid_7}}** (e.g. Dynamic pose)
8. **{{grid_8}}** (e.g. Candid moment)
9. **{{grid_9}}** (e.g. Wide environmental shot)

## Style
{{style}}
`,
  categories: [
    {
      name: '核心 (Core)',
      slots: [
        { id: 'subject', label: '主体 (Subject)', placeholder: 'Model name or description' },
        { id: 'clothing', label: '服饰 (Clothing)', placeholder: 'Main outfit description' },
        { id: 'lighting', label: '灯光 (Lighting)', placeholder: 'Lighting setup', options: ['Softbox studio light', 'Natural golden hour', 'Neon cyberpunk', 'Dark moody'] },
        { id: 'style', label: '风格 (Style)', placeholder: 'Photography style', options: ['Kodak Portra 400', 'Black and White', 'Cinematic 35mm', 'Vogue Magazine'] },
      ]
    },
    {
      name: '网格细节 (Grid Specs)',
      slots: [
        { id: 'grid_1', label: 'Shot 1 (Detail)', placeholder: 'Close-up on eyes' },
        { id: 'grid_2', label: 'Shot 2 (Angle)', placeholder: 'Side profile' },
        { id: 'grid_3', label: 'Shot 3 (Item)', placeholder: 'Accessory detail' },
        { id: 'grid_4', label: 'Shot 4 (Action)', placeholder: 'Hand gesture' },
        { id: 'grid_5', label: 'Shot 5 (Full)', placeholder: 'Full body center' },
        { id: 'grid_6', label: 'Shot 6 (Back)', placeholder: 'Back view' },
        { id: 'grid_7', label: 'Shot 7 (Pose)', placeholder: 'Dynamic pose' },
        { id: 'grid_8', label: 'Shot 8 (Mood)', placeholder: 'Candid smile' },
        { id: 'grid_9', label: 'Shot 9 (Wide)', placeholder: 'Wide angle shot' },
      ]
    }
  ]
};

// 3. Cinematic Scene
const TEMPLATE_CINEMATIC: Template = {
  id: 'cinematic_scene',
  name: '电影感场景 (Cinematic Scene)',
  description: 'High-quality cinematic scene construction with camera and atmosphere control.',
  content: `A cinematic shot of **{{subject}}** in **{{location}}**.
Action: **{{action}}**.
Camera: **{{camera}}** capturing a **{{shot_type}}**.
Lighting: **{{lighting}}** creating a **{{mood}}** atmosphere.
Details: High resolution, 8k, **{{film_stock}}**.
`,
  categories: [
    {
      name: '场景 (Scene)',
      slots: [
        { id: 'subject', label: '主体 (Subject)', placeholder: 'Main character' },
        { id: 'location', label: '地点 (Location)', placeholder: 'Scene background' },
        { id: 'action', label: '动作 (Action)', placeholder: 'What is happening?' },
      ]
    },
    {
      name: '摄影 (Cinematography)',
      slots: [
        { id: 'camera', label: '相机 (Camera)', placeholder: 'Lens/Camera type', options: ['35mm Lens', 'IMAX 70mm', 'GoPro', 'Drone'] },
        { id: 'shot_type', label: '景别 (Shot Type)', placeholder: 'Angle/Zoom', options: ['Wide shot', 'Close-up', 'Low angle', 'Over-the-shoulder'] },
        { id: 'lighting', label: '灯光 (Lighting)', placeholder: 'Light source', options: ['Volumetric fog', 'Rembrandt lighting', 'Neon signs', 'Bioluminescence'] },
        { id: 'mood', label: '氛围 (Mood)', placeholder: 'Emotional tone', options: ['Mysterious', 'Joyful', 'Tense', 'Melancholic'] },
        { id: 'film_stock', label: '胶片 (Film Stock)', placeholder: 'Film look', options: ['Kodak Vision3', 'Fujifilm Velvia', 'Technicolor', 'Vintage 1920s'] },
      ]
    }
  ]
};

const TEMPLATES = [TEMPLATE_CHARACTER, TEMPLATE_GRID, TEMPLATE_CINEMATIC];

const PromptBuilder: React.FC<PromptBuilderProps> = ({ onGenerate, isLoading, language, onGenerateImage }) => {
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(TEMPLATES[0].id);
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);
  
  const currentTemplate = TEMPLATES.find(t => t.id === selectedTemplateId) || TEMPLATES[0];

  // Helper to get random item
  const getRandom = (arr: string[]) => arr[Math.floor(Math.random() * arr.length)];

  const handleInputChange = (id: string, value: string) => {
    setInputs(prev => ({ ...prev, [id]: value }));
  };

  const fillRandom = (slot: TemplateSlot) => {
    if (slot.options && slot.options.length > 0) {
      handleInputChange(slot.id, getRandom(slot.options));
    }
  };

  const fillRandomAll = () => {
    const newInputs = { ...inputs };
    currentTemplate.categories.forEach(cat => {
      cat.slots.forEach(slot => {
        if (slot.options && slot.options.length > 0) {
          newInputs[slot.id] = getRandom(slot.options);
        }
      });
    });
    setInputs(newInputs);
  };

  const handleClear = () => {
    setInputs({});
  };

  // Compile the prompt by replacing {{key}} with inputs[key]
  const compilePrompt = () => {
    let text = currentTemplate.content;
    const matches = text.match(/{{([^}]+)}}/g);
    
    if (matches) {
      matches.forEach(match => {
        const key = match.replace(/{{|}}/g, '');
        const val = inputs[key];
      });
    }
    return text;
  };

  // Render function for the preview panel (supports highlighting)
  const renderPreview = () => {
    const text = currentTemplate.content;
    const elements: React.ReactNode[] = [];
    let lastIndex = 0;
    const regex = /{{([^}]+)}}/g;
    let match;

    while ((match = regex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        elements.push(text.substring(lastIndex, match.index));
      }
      
      const key = match[1];
      const value = inputs[key];
      const hasValue = value && value.trim().length > 0;

      elements.push(
        <span 
          key={match.index} 
          className={`
            inline-block px-1.5 py-0.5 mx-0.5 rounded border transition-colors cursor-pointer
            ${hasValue 
              ? 'bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-900/40 dark:text-purple-300 dark:border-purple-700 font-medium' 
              : 'bg-slate-200 text-slate-500 border-slate-300 dark:bg-slate-700 dark:text-slate-400 dark:border-slate-600 border-dashed text-xs uppercase'
            }
          `}
          title={`Slot: ${key}`}
        >
          {hasValue ? value : key}
        </span>
      );

      lastIndex = regex.lastIndex;
    }

    if (lastIndex < text.length) {
      elements.push(text.substring(lastIndex));
    }

    return (
      <div className="whitespace-pre-wrap font-mono text-sm leading-relaxed text-slate-700 dark:text-slate-300">
        {elements}
      </div>
    );
  };

  const getCleanPrompt = () => {
    return currentTemplate.content.replace(/{{([^}]+)}}/g, (match, key) => {
      return inputs[key] || '';
    });
  };

  const copyResult = () => {
    navigator.clipboard.writeText(getCleanPrompt());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({});
  const toggleCategory = (idx: number) => {
    setExpandedCategories(prev => ({ ...prev, [idx]: !prev[idx] }));
  };

  useEffect(() => {
    const initial: Record<string, boolean> = {};
    currentTemplate.categories.forEach((_, idx) => initial[idx] = true);
    setExpandedCategories(initial);
  }, [currentTemplate]);

  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950">
      {/* Header / Template Selector */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-6 py-4 flex flex-wrap gap-4 items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="bg-purple-100 dark:bg-purple-900/30 p-2 rounded-lg text-purple-600 dark:text-purple-400">
            <LayersIcon className="w-5 h-5" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">
              Template (模板)
            </label>
            <div className="relative">
              <select
                value={selectedTemplateId}
                onChange={(e) => {
                  setSelectedTemplateId(e.target.value);
                  setInputs({});
                }}
                className="appearance-none bg-slate-100 dark:bg-slate-800 border-none font-bold text-slate-800 dark:text-slate-100 pr-8 py-1 focus:ring-0 cursor-pointer text-lg"
              >
                {TEMPLATES.map(t => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
              <ChevronDownIcon className="w-4 h-4 text-slate-400 absolute right-0 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
           <button 
             onClick={handleClear}
             className="px-3 py-2 text-slate-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors text-sm font-medium flex items-center gap-2"
           >
             <RotateCcwIcon className="w-4 h-4" />
             {language === 'zh' ? '清空' : 'Clear'}
           </button>
           <button 
             onClick={fillRandomAll}
             className="px-4 py-2 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 hover:bg-purple-200 dark:hover:bg-purple-900/50 rounded-lg transition-colors text-sm font-bold flex items-center gap-2"
           >
             <DiceIcon className="w-4 h-4" />
             {language === 'zh' ? '随机填充' : 'Randomize'}
           </button>
        </div>
      </div>

      <div className="flex-grow flex flex-col md:flex-row overflow-hidden">
        
        {/* LEFT COLUMN: Preview & Output */}
        <div className="flex-1 flex flex-col min-h-[300px] border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-black/20 overflow-hidden">
           {/* Preview Container */}
           <div className="flex-grow p-6 overflow-y-auto">
             <div className="bg-white dark:bg-slate-900 shadow-sm border border-slate-200 dark:border-slate-700 rounded-xl min-h-full flex flex-col">
               {/* Paper Header */}
               <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-800/30 rounded-t-xl">
                 <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                   <FileTextIcon className="w-4 h-4" />
                   <span className="text-xs font-bold uppercase tracking-wider">Preview Document</span>
                 </div>
                 <div className="flex items-center gap-2">
                    {onGenerateImage && (
                       <button
                          onClick={() => onGenerateImage(getCleanPrompt())}
                          className="flex items-center gap-1.5 text-xs font-medium bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 hover:bg-purple-200 dark:hover:bg-purple-900/50 px-2 py-1 rounded shadow-sm transition-colors"
                       >
                          <PhotoIcon className="w-3 h-3" />
                          Generate Image
                       </button>
                    )}
                    <button
                      onClick={copyResult}
                      className="text-slate-400 hover:text-purple-600 transition-colors flex items-center gap-1.5 text-xs font-medium bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2 py-1 rounded shadow-sm"
                    >
                      {copied ? <CheckIcon className="w-3 h-3" /> : <CopyIcon className="w-3 h-3" />}
                      {copied ? 'Copied' : 'Copy Text'}
                    </button>
                 </div>
               </div>
               
               {/* Content */}
               <div className="p-8">
                 <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-2">{currentTemplate.name}</h1>
                 <p className="text-slate-500 dark:text-slate-500 text-sm mb-6 italic border-l-2 border-purple-200 dark:border-purple-800 pl-3">
                   {currentTemplate.description}
                 </p>
                 <div className="prose prose-slate dark:prose-invert max-w-none">
                    {renderPreview()}
                 </div>
               </div>
             </div>
           </div>

           {/* Action Bar (Enhance) */}
           <div className="p-4 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
             <button
                onClick={() => onGenerate(getCleanPrompt(), true)}
                disabled={isLoading}
                className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl shadow-lg shadow-purple-500/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
             >
                {isLoading ? <span className="animate-spin">⏳</span> : <SparklesIcon className="w-5 h-5" />}
                {language === 'zh' ? '使用 AI 润色并生成' : 'AI Enhance & Generate'}
             </button>
           </div>
        </div>

        {/* RIGHT COLUMN: Configuration (Slots) */}
        <div className="w-full md:w-[400px] bg-white dark:bg-slate-900 flex flex-col border-l border-slate-200 dark:border-slate-800 overflow-hidden">
           <div className="p-4 bg-slate-50/50 dark:bg-slate-800/30 border-b border-slate-200 dark:border-slate-800">
             <h3 className="font-bold text-slate-700 dark:text-slate-200 flex items-center gap-2">
               <span className="w-2 h-2 rounded-full bg-purple-500"></span>
               {language === 'zh' ? '词库配置' : 'Lexicon Config'}
             </h3>
             <p className="text-xs text-slate-400 mt-1 pl-4">
               {language === 'zh' ? '填写下方字段以构建提示词' : 'Fill in the fields below to build your prompt'}
             </p>
           </div>

           <div className="flex-grow overflow-y-auto p-4 space-y-4">
              {currentTemplate.categories.map((category, idx) => (
                <div key={idx} className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-slate-50 dark:bg-slate-800/20">
                  <button
                    onClick={() => toggleCategory(idx)}
                    className="w-full px-4 py-3 flex items-center justify-between hover:bg-slate-100 dark:hover:bg-slate-800/50 transition-colors"
                  >
                    <span className="font-semibold text-sm text-slate-700 dark:text-slate-200">{category.name}</span>
                    <ChevronDownIcon className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${expandedCategories[idx] ? 'rotate-180' : ''}`} />
                  </button>
                  
                  {expandedCategories[idx] && (
                    <div className="px-4 pb-4 space-y-4 pt-2 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800/50">
                      {category.slots.map(slot => (
                        <div key={slot.id} className="group">
                          <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 flex justify-between items-center">
                            {slot.label}
                            {slot.options && (
                              <button 
                                onClick={() => fillRandom(slot)} 
                                className="text-purple-400 hover:text-purple-600 opacity-0 group-hover:opacity-100 transition-opacity"
                                title="Randomize this slot"
                              >
                                <DiceIcon className="w-3 h-3" />
                              </button>
                            )}
                          </label>
                          <div className="relative">
                            <input
                              type="text"
                              value={inputs[slot.id] || ''}
                              onChange={(e) => handleInputChange(slot.id, e.target.value)}
                              placeholder={slot.placeholder}
                              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 outline-none transition-all placeholder:text-slate-300 dark:placeholder:text-slate-600"
                            />
                            {/* Short code tag visual */}
                            <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none opacity-0 group-focus-within:opacity-100 transition-opacity">
                              <span className="text-[10px] bg-slate-200 dark:bg-slate-700 text-slate-500 px-1 rounded font-mono">
                                {"{{" + slot.id + "}}"}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
           </div>
        </div>
      </div>
    </div>
  );
};

export default PromptBuilder;