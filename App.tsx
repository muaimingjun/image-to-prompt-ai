import React, { useState, useEffect } from 'react';
import ImageUploader from './components/ImageUploader';
import VideoUploader from './components/VideoUploader';
import PromptResultCard from './components/PromptResultCard';
import ApiKeyModal from './components/ApiKeyModal';
import { generatePromptFromImage, generatePromptFromText, generatePromptFromVideo } from './services/geminiService';
import { AnalysisState, ModelType } from './types';
import { 
  LangIcon, 
  PhotoIcon as ImageIcon, 
  FileTextIcon,
  CheckCircleIcon,
  ChevronDownIcon,
  CopyIcon,
  CheckIcon,
  LoadingIcon,
  ChevronsRightIcon,
  WandIcon,
  EditIcon,
  RotateCcwIcon,
  RotateCwIcon,
  KeyIcon,
  VideoIcon
} from './components/Icon';

const MODELS = [
  { id: 'general', name: '通用描述', desc: '图片的自然语言描述' },
  { id: 'flux', name: 'Flux', desc: '针对 Flux AI 模型优化' },
  { id: 'midjourney', name: 'Midjourney', desc: 'Midjourney 定制参数' },
  { id: 'stable_diffusion', name: 'Stable Diffusion', desc: 'SD 模型格式化' }
];

const PROMPT_LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'es', label: 'Español' },
  { code: 'fr', label: 'Français' },
  { code: 'de', label: 'Deutsch' },
  { code: 'zh', label: '简体中文' },
  { code: 'zh-TW', label: '繁體中文' },
  { code: 'ko', label: '한국어' },
  { code: 'ru', label: 'Русский' },
  { code: 'ja', label: '日本語' },
  { code: 'it', label: 'Italiano' },
  { code: 'pt', label: 'Português' },
  { code: 'ar', label: 'العربية' },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'tr', label: 'Türkçe' },
  { code: 'vi', label: 'Tiếng Việt' },
  { code: 'id', label: 'Bahasa Indonesia' },
];

const TEXTS: Record<string, any> = {
  zh: {
    title_image: '免费图片转提示词生成器',
    title_text: 'AI 文本转提示词生成器',
    title_video: 'Sora 视频转提示词生成器',
    subtitle_image: '将图片转换为提示词，以生成您自己的图片',
    subtitle_text: '从简单的想法生成详细的 Stable Diffusion 和 Midjourney 提示词',
    subtitle_video: '分析视频内容，生成适合 Sora 等模型的详细视频生成提示词',
    tab_image: '图片转提示词',
    tab_text: '文本转提示词',
    tab_video: '视频转提示词',
    upload_btn: '上传图片',
    upload_video_btn: '上传视频',
    url_btn: '输入图片 URL',
    url_placeholder: 'https://example.com/image.jpg',
    load_image: '加载图片',
    cors_note: '注意: 链接必须允许跨域访问 (CORS)',
    preview: '图片预览',
    preview_video: '视频预览',
    preview_placeholder: '您的图片将显示在这里',
    preview_video_placeholder: '您的视频将显示在这里',
    analyzing: 'AI 正在分析...',
    select_model: '选择 AI 模型',
    prompt_lang: '提示词语言',
    generate: '生成提示词',
    generating: '生成中...',
    history: '查看历史',
    result_placeholder: '生成的提示词将在此处显示',
    copy: '复制',
    copied: '已复制',
    image_desc: '图片描述',
    tags: '标签',
    text_input_label: '提示词',
    text_input_placeholder: "从一个简单的想法开始,比如'一只狗'或'一棵树'。",
    magic_enhance: '魔法增强',
    ai_edit: 'AI 编辑',
    translate: '翻译',
    result_label: '结果',
    footer_text: '想要分析图像的特定方面，如艺术风格或描述图像中的人物吗？试试我们的',
    footer_link: 'AI图片描述生成器',
    tool_name: 'ITGPT'
  },
  en: {
    title_image: 'Free Image to Prompt Generator',
    title_text: 'AI Text to Prompt Generator',
    title_video: 'Sora Video to Prompt Generator',
    subtitle_image: 'Convert images to prompts to generate your own images',
    subtitle_text: 'Generate detailed Stable Diffusion and Midjourney prompts from simple ideas',
    subtitle_video: 'Analyze video content to generate detailed prompts for Sora models',
    tab_image: 'Image to Prompt',
    tab_text: 'Text to Prompt',
    tab_video: 'Video to Prompt',
    upload_btn: 'Upload Image',
    upload_video_btn: 'Upload Video',
    url_btn: 'Image URL',
    url_placeholder: 'https://example.com/image.jpg',
    load_image: 'Load Image',
    cors_note: 'Note: URL must allow Cross-Origin (CORS)',
    preview: 'Image Preview',
    preview_video: 'Video Preview',
    preview_placeholder: 'Your image will appear here',
    preview_video_placeholder: 'Your video will appear here',
    analyzing: 'AI Analyzing...',
    select_model: 'Select AI Model',
    prompt_lang: 'Prompt Language',
    generate: 'Generate Prompt',
    generating: 'Generating...',
    history: 'History',
    result_placeholder: 'Generated prompt will appear here',
    copy: 'Copy',
    copied: 'Copied',
    image_desc: 'Image Description',
    tags: 'Tags',
    text_input_label: 'Prompt Idea',
    text_input_placeholder: "Start with a simple idea, e.g., 'a dog' or 'a tree'.",
    magic_enhance: 'Magic Enhance',
    ai_edit: 'AI Edit',
    translate: 'Translate',
    result_label: 'Result',
    footer_text: 'Want to analyze specific aspects like art style? Try our',
    footer_link: 'AI Image Description Generator',
    tool_name: 'ITGPT'
  }
};

const App: React.FC = () => {
  // UI State
  const [uiLanguage, setUiLanguage] = useState<'zh' | 'en'>('zh');
  const t = TEXTS[uiLanguage];

  // Tabs
  const [activeTab, setActiveTab] = useState<'image' | 'text' | 'video'>('image');

  // API Key State
  const [apiKey, setApiKey] = useState<string>('');
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState(false);

  // Initialize API Key from localStorage
  useEffect(() => {
    const storedKey = localStorage.getItem('gemini_api_key');
    if (storedKey) {
      setApiKey(storedKey);
    }
  }, []);

  const handleSaveApiKey = (key: string) => {
    setApiKey(key);
    localStorage.setItem('gemini_api_key', key);
  };

  // Image to Prompt State
  const [currentImage, setCurrentImage] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>('');
  const [selectedModel, setSelectedModel] = useState<ModelType>('general');
  const [promptLanguage, setPromptLanguage] = useState<string>('zh'); // Default changed to 'zh'
  const [inputType, setInputType] = useState<'upload' | 'url'>('upload');
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [analysisState, setAnalysisState] = useState<AnalysisState>({
    isLoading: false,
    error: null,
    result: null,
  });

  // Video to Prompt State
  const [currentVideo, setCurrentVideo] = useState<string | null>(null);
  const [videoMimeType, setVideoMimeType] = useState<string>('');

  // Text to Prompt State
  const [textInput, setTextInput] = useState('');
  const [textResult, setTextResult] = useState('');
  const [isTextLoading, setIsTextLoading] = useState(false);
  const [textCopied, setTextCopied] = useState(false);

  // Handlers - Image
  const handleImageSelected = (base64: string, mime: string) => {
    setCurrentImage(base64);
    setMimeType(mime);
    setAnalysisState({ isLoading: false, error: null, result: null });
  };

  const handleUrlSubmit = async () => {
    if (!imageUrlInput) return;
    
    setAnalysisState({ isLoading: true, error: null, result: null });
    try {
      const response = await fetch(imageUrlInput);
      if (!response.ok) throw new Error("Failed to load image from URL");
      const blob = await response.blob();
      
      const reader = new FileReader();
      reader.onload = (e) => {
         const result = e.target?.result as string;
         const base64 = result.split(',')[1];
         setCurrentImage(base64);
         setMimeType(blob.type);
         setAnalysisState({ isLoading: false, error: null, result: null });
      };
      reader.readAsDataURL(blob);
    } catch (e: any) {
       setAnalysisState({ 
         isLoading: false, 
         error: uiLanguage === 'zh' ? "无法加载图片 URL (可能受跨域限制)，请尝试下载后上传。" : "Failed to load image URL (CORS restricted), please download and upload.", 
         result: null 
       });
    }
  };

  const checkApiKey = (): boolean => {
    if (!apiKey) {
      setIsApiKeyModalOpen(true);
      return false;
    }
    return true;
  };

  const handleGenerate = async () => {
    if (!currentImage) return;
    if (!checkApiKey()) return;

    setAnalysisState({ isLoading: true, error: null, result: null });
    try {
      const result = await generatePromptFromImage(currentImage, mimeType, selectedModel, promptLanguage, apiKey);
      setAnalysisState({ isLoading: false, error: null, result });
    } catch (error: any) {
      setAnalysisState({ 
        isLoading: false, 
        error: error.message || (uiLanguage === 'zh' ? "生成失败，请重试。" : "Generation failed, please try again."), 
        result: null 
      });
    }
  };

  // Handlers - Video
  const handleVideoSelected = (base64: string, mime: string) => {
    setCurrentVideo(base64);
    setVideoMimeType(mime);
    setAnalysisState({ isLoading: false, error: null, result: null });
  };

  const handleVideoGenerate = async () => {
    if (!currentVideo) return;
    if (!checkApiKey()) return;

    setAnalysisState({ isLoading: true, error: null, result: null });
    try {
      const result = await generatePromptFromVideo(currentVideo, videoMimeType, promptLanguage, apiKey);
      setAnalysisState({ isLoading: false, error: null, result });
    } catch (error: any) {
      setAnalysisState({ 
        isLoading: false, 
        error: error.message || (uiLanguage === 'zh' ? "生成失败，请重试。" : "Generation failed, please try again."), 
        result: null 
      });
    }
  };

  // Handlers - Text
  const handleTextGenerate = async () => {
    if (!textInput.trim()) return;
    if (!checkApiKey()) return;

    setIsTextLoading(true);
    setTextResult('');
    try {
      const result = await generatePromptFromText(textInput, apiKey);
      setTextResult(result);
    } catch (error) {
      console.error(error);
      setTextResult(uiLanguage === 'zh' ? "生成失败，请重试。" : "Generation failed, please try again.");
    } finally {
      setIsTextLoading(false);
    }
  };

  const copyTextResult = () => {
    if (textResult) {
      navigator.clipboard.writeText(textResult);
      setTextCopied(true);
      setTimeout(() => setTextCopied(false), 2000);
    }
  };

  const toggleLanguage = () => {
    setUiLanguage(prev => prev === 'zh' ? 'en' : 'zh');
  };

  const getPageTitle = () => {
    switch(activeTab) {
      case 'video': return t.title_video;
      case 'text': return t.title_text;
      case 'image': 
      default: return t.title_image;
    }
  };

  const getPageSubtitle = () => {
    switch(activeTab) {
      case 'video': return t.subtitle_video;
      case 'text': return t.subtitle_text;
      case 'image': 
      default: return t.subtitle_image;
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans flex flex-col transition-colors duration-200">
      <ApiKeyModal 
        isOpen={isApiKeyModalOpen} 
        onClose={() => setIsApiKeyModalOpen(false)} 
        onSave={handleSaveApiKey}
        initialKey={apiKey}
      />

      {/* Navbar */}
      <nav className="border-b border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 sticky top-0 z-50 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="bg-purple-600 text-white p-1.5 rounded-lg">
               <ImageIcon className="w-5 h-5" />
            </div>
            <span className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">ITGPT</span>
          </div>
          
          <div className="flex items-center space-x-4">
             <button 
                onClick={() => setIsApiKeyModalOpen(true)}
                className={`flex items-center space-x-1 px-3 py-2 rounded-lg transition-colors text-sm font-medium ${apiKey ? 'text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20' : 'text-slate-600 dark:text-slate-300 hover:text-purple-600 dark:hover:text-purple-400 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
             >
                <KeyIcon className="w-4 h-4" />
                <span>{apiKey ? 'API Key Set' : 'Set API Key'}</span>
             </button>
             <div className="h-6 w-px bg-slate-200 dark:bg-slate-700 mx-2"></div>
             
             <button 
                onClick={toggleLanguage}
                className="p-2 text-slate-500 dark:text-slate-400 hover:text-purple-600 dark:hover:text-purple-400 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-full transition-colors flex items-center space-x-1"
                title="Switch Language"
             >
               <LangIcon className="w-5 h-5" />
               <span className="text-xs font-semibold">{uiLanguage.toUpperCase()}</span>
             </button>
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-4 py-12 flex-grow">
        {/* Header */}
        <div className="text-center mb-10 space-y-3">
          <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white">
            {getPageTitle()}
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-lg">
            {getPageSubtitle()}
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex justify-center mb-8 border-b border-slate-200 dark:border-slate-800">
          <div className="flex space-x-8">
            <button 
              onClick={() => setActiveTab('image')}
              className={`flex items-center space-x-2 px-4 py-4 border-b-2 font-semibold transition-colors ${activeTab === 'image' ? 'border-purple-600 text-purple-600 dark:text-purple-400 dark:border-purple-400' : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'}`}
            >
              <ImageIcon className="w-5 h-5" />
              <span>{t.tab_image}</span>
            </button>
            <button 
              onClick={() => setActiveTab('text')}
              className={`flex items-center space-x-2 px-4 py-4 border-b-2 font-semibold transition-colors ${activeTab === 'text' ? 'border-purple-600 text-purple-600 dark:text-purple-400 dark:border-purple-400' : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'}`}
            >
              <FileTextIcon className="w-5 h-5" />
              <span>{t.tab_text}</span>
            </button>
            <button 
              onClick={() => setActiveTab('video')}
              className={`flex items-center space-x-2 px-4 py-4 border-b-2 font-semibold transition-colors ${activeTab === 'video' ? 'border-purple-600 text-purple-600 dark:text-purple-400 dark:border-purple-400' : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'}`}
            >
              <VideoIcon className="w-5 h-5" />
              <span>{t.tab_video}</span>
            </button>
          </div>
        </div>

        {/* --- Image to Prompt View --- */}
        {activeTab === 'image' && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-1 mb-8 animate-fade-in transition-colors duration-200">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                {/* Left Column: Upload */}
                <div className="flex flex-col">
                  <div className="flex space-x-1 mb-0">
                     <button 
                        onClick={() => setInputType('upload')}
                        className={`px-5 py-2.5 text-sm font-semibold rounded-t-lg transition-colors border-t border-x ${inputType === 'upload' ? 'bg-purple-50 dark:bg-purple-900/20 border-purple-100 dark:border-purple-900 text-purple-700 dark:text-purple-300' : 'bg-white dark:bg-slate-900 border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'}`}
                     >
                       {t.upload_btn}
                     </button>
                     <button 
                        onClick={() => setInputType('url')}
                        className={`px-5 py-2.5 text-sm font-semibold rounded-t-lg transition-colors border-t border-x ${inputType === 'url' ? 'bg-purple-50 dark:bg-purple-900/20 border-purple-100 dark:border-purple-900 text-purple-700 dark:text-purple-300' : 'bg-white dark:bg-slate-900 border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'}`}
                     >
                       {t.url_btn}
                     </button>
                  </div>

                  <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl rounded-tl-none border border-slate-200 dark:border-slate-700 p-6 h-64 transition-colors duration-200">
                    {inputType === 'upload' ? (
                      <ImageUploader 
                        onImageSelected={handleImageSelected} 
                        isLoading={analysisState.isLoading}
                        currentImage={currentImage}
                      />
                    ) : (
                       <div className="flex flex-col h-full justify-center space-y-4">
                          <label className="text-sm font-medium text-slate-700 dark:text-slate-300">{t.url_btn}</label>
                          <input 
                            type="url" 
                            placeholder={t.url_placeholder}
                            className="w-full border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg px-4 py-3 focus:ring-2 focus:ring-purple-500 focus:outline-none placeholder-slate-400 dark:placeholder-slate-500"
                            value={imageUrlInput}
                            onChange={(e) => setImageUrlInput(e.target.value)}
                          />
                          <button 
                            onClick={handleUrlSubmit}
                            className="bg-slate-900 dark:bg-slate-700 text-white py-2 rounded-lg hover:bg-slate-800 dark:hover:bg-slate-600 transition-colors"
                          >
                            {t.load_image}
                          </button>
                          <p className="text-xs text-slate-400 dark:text-slate-500">{t.cors_note}</p>
                       </div>
                    )}
                  </div>
                </div>

                {/* Right Column: Preview */}
                <div className="flex flex-col">
                   <div className="mb-2.5 py-2.5 text-sm font-bold text-slate-900 dark:text-white">{t.preview}</div>
                   <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 p-6 h-64 flex items-center justify-center relative overflow-hidden transition-colors duration-200">
                     {currentImage ? (
                       <img src={`data:${mimeType};base64,${currentImage}`} className="max-h-full max-w-full object-contain rounded shadow-sm z-10" alt="Preview"/>
                     ) : (
                       <div className="text-center">
                         <div className="w-16 h-16 bg-slate-200 dark:bg-slate-700 rounded-xl mx-auto mb-4 flex items-center justify-center">
                            <ImageIcon className="w-8 h-8 text-slate-400 dark:text-slate-500" />
                         </div>
                         <p className="text-slate-500 dark:text-slate-400 text-sm">{t.preview_placeholder}</p>
                       </div>
                     )}
                     {analysisState.isLoading && (
                        <div className="absolute inset-0 bg-white/80 dark:bg-slate-900/80 z-20 flex flex-col items-center justify-center backdrop-blur-sm">
                           <LoadingIcon className="w-10 h-10 text-purple-600 dark:text-purple-400 mb-3" />
                           <p className="text-purple-600 dark:text-purple-400 font-medium">{t.analyzing}</p>
                        </div>
                     )}
                   </div>
                </div>
             </div>

             <div className="border-t border-slate-100 dark:border-slate-800 pt-8">
               {/* Model Selection */}
               <div className="mb-8">
                 <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">{t.select_model}</h3>
                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                   {MODELS.map((model) => (
                     <div 
                       key={model.id}
                       onClick={() => setSelectedModel(model.id as ModelType)}
                       className={`
                         relative cursor-pointer p-5 rounded-xl border-2 transition-all
                         ${selectedModel === model.id 
                           ? 'border-purple-600 bg-white dark:bg-slate-800 shadow-sm' 
                           : 'border-slate-200 dark:border-slate-700 hover:border-purple-300 dark:hover:border-purple-500 bg-white dark:bg-slate-800'}
                       `}
                     >
                       <div className="flex justify-between items-start mb-2">
                         <span className={`font-bold ${selectedModel === model.id ? 'text-slate-900 dark:text-white' : 'text-slate-900 dark:text-white'}`}>
                           {model.name}
                         </span>
                         {selectedModel === model.id && (
                           <CheckCircleIcon className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                         )}
                       </div>
                       <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                         {model.desc}
                       </p>
                     </div>
                   ))}
                 </div>
               </div>

               {/* Language & Actions */}
               <div className="mb-8">
                 <label className="block text-sm font-bold text-slate-900 dark:text-white mb-2">{t.prompt_lang}</label>
                 <div className="relative w-full md:w-64 mb-6">
                   <select 
                     value={promptLanguage}
                     onChange={(e) => setPromptLanguage(e.target.value)}
                     className="w-full appearance-none bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 py-2.5 px-4 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent cursor-pointer"
                   >
                     {PROMPT_LANGUAGES.map((lang) => (
                       <option key={lang.code} value={lang.code}>{lang.label}</option>
                     ))}
                   </select>
                   <ChevronDownIcon className="absolute right-3 top-3.5 w-4 h-4 text-slate-500 pointer-events-none" />
                 </div>

                 <div className="flex items-center space-x-4">
                    <button 
                      onClick={handleGenerate}
                      disabled={!currentImage || analysisState.isLoading}
                      className={`
                        px-6 py-2.5 rounded-lg font-bold text-white shadow-sm transition-all text-lg
                        ${!currentImage || analysisState.isLoading 
                          ? 'bg-slate-300 dark:bg-slate-700 cursor-not-allowed' 
                          : 'bg-purple-600 hover:bg-purple-700 dark:hover:bg-purple-500 hover:shadow-purple-500/25 active:scale-95'}
                      `}
                    >
                      {analysisState.isLoading ? (
                        <div className="flex items-center">
                          <LoadingIcon className="w-5 h-5 mr-2" />
                          {t.generating}
                        </div>
                      ) : (
                        t.generate
                      )}
                    </button>
                    <a href="#" className="text-purple-600 dark:text-purple-400 text-sm font-medium hover:underline flex items-center">
                      {t.history}
                    </a>
                 </div>
               </div>

               {/* Result Area */}
               <div className="bg-white dark:bg-slate-900 transition-colors duration-200">
                 {analysisState.error && (
                    <div className="mb-4 p-4 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-lg text-sm flex items-center">
                       <span className="mr-2">⚠️</span> {analysisState.error}
                    </div>
                 )}
                 
                 {analysisState.result ? (
                   <PromptResultCard result={analysisState.result} />
                 ) : (
                    <div className="relative group">
                       <textarea
                         readOnly
                         value={''}
                         placeholder={t.result_placeholder}
                         className="w-full h-40 p-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-300 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-purple-500 resize-none font-mono text-sm leading-relaxed"
                       />
                    </div>
                 )}
               </div>
             </div>
          </div>
        )}

        {/* --- Video to Prompt View --- */}
        {activeTab === 'video' && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-1 mb-8 animate-fade-in transition-colors duration-200">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                {/* Left Column: Upload */}
                <div className="flex flex-col">
                  <div className="flex space-x-1 mb-0">
                     <button 
                        className={`px-5 py-2.5 text-sm font-semibold rounded-t-lg transition-colors border-t border-x bg-purple-50 dark:bg-purple-900/20 border-purple-100 dark:border-purple-900 text-purple-700 dark:text-purple-300`}
                     >
                       {t.upload_video_btn}
                     </button>
                  </div>

                  <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl rounded-tl-none border border-slate-200 dark:border-slate-700 p-6 h-64 transition-colors duration-200">
                     <VideoUploader 
                       onVideoSelected={handleVideoSelected} 
                       isLoading={analysisState.isLoading}
                       currentVideo={currentVideo}
                       mimeType={videoMimeType}
                     />
                  </div>
                </div>

                {/* Right Column: Preview */}
                <div className="flex flex-col">
                   <div className="mb-2.5 py-2.5 text-sm font-bold text-slate-900 dark:text-white">{t.preview_video}</div>
                   <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 p-6 h-64 flex items-center justify-center relative overflow-hidden transition-colors duration-200">
                     {currentVideo ? (
                       <video src={`data:${videoMimeType};base64,${currentVideo}`} controls className="max-h-full max-w-full object-contain rounded shadow-sm z-10" />
                     ) : (
                       <div className="text-center">
                         <div className="w-16 h-16 bg-slate-200 dark:bg-slate-700 rounded-xl mx-auto mb-4 flex items-center justify-center">
                            <VideoIcon className="w-8 h-8 text-slate-400 dark:text-slate-500" />
                         </div>
                         <p className="text-slate-500 dark:text-slate-400 text-sm">{t.preview_video_placeholder}</p>
                       </div>
                     )}
                     {analysisState.isLoading && (
                        <div className="absolute inset-0 bg-white/80 dark:bg-slate-900/80 z-20 flex flex-col items-center justify-center backdrop-blur-sm">
                           <LoadingIcon className="w-10 h-10 text-purple-600 dark:text-purple-400 mb-3" />
                           <p className="text-purple-600 dark:text-purple-400 font-medium">{t.analyzing}</p>
                        </div>
                     )}
                   </div>
                </div>
             </div>

             <div className="border-t border-slate-100 dark:border-slate-800 pt-8">
               {/* Language & Actions */}
               <div className="mb-8">
                 <label className="block text-sm font-bold text-slate-900 dark:text-white mb-2">{t.prompt_lang}</label>
                 <div className="relative w-full md:w-64 mb-6">
                   <select 
                     value={promptLanguage}
                     onChange={(e) => setPromptLanguage(e.target.value)}
                     className="w-full appearance-none bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 py-2.5 px-4 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent cursor-pointer"
                   >
                     {PROMPT_LANGUAGES.map((lang) => (
                       <option key={lang.code} value={lang.code}>{lang.label}</option>
                     ))}
                   </select>
                   <ChevronDownIcon className="absolute right-3 top-3.5 w-4 h-4 text-slate-500 pointer-events-none" />
                 </div>

                 <div className="flex items-center space-x-4">
                    <button 
                      onClick={handleVideoGenerate}
                      disabled={!currentVideo || analysisState.isLoading}
                      className={`
                        px-6 py-2.5 rounded-lg font-bold text-white shadow-sm transition-all text-lg
                        ${!currentVideo || analysisState.isLoading 
                          ? 'bg-slate-300 dark:bg-slate-700 cursor-not-allowed' 
                          : 'bg-purple-600 hover:bg-purple-700 dark:hover:bg-purple-500 hover:shadow-purple-500/25 active:scale-95'}
                      `}
                    >
                      {analysisState.isLoading ? (
                        <div className="flex items-center">
                          <LoadingIcon className="w-5 h-5 mr-2" />
                          {t.generating}
                        </div>
                      ) : (
                        t.generate
                      )}
                    </button>
                    <a href="#" className="text-purple-600 dark:text-purple-400 text-sm font-medium hover:underline flex items-center">
                      {t.history}
                    </a>
                 </div>
               </div>

               {/* Result Area */}
               <div className="bg-white dark:bg-slate-900 transition-colors duration-200">
                 {analysisState.error && (
                    <div className="mb-4 p-4 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-lg text-sm flex items-center">
                       <span className="mr-2">⚠️</span> {analysisState.error}
                    </div>
                 )}
                 
                 {analysisState.result ? (
                   <PromptResultCard result={analysisState.result} />
                 ) : (
                    <div className="relative group">
                       <textarea
                         readOnly
                         value={''}
                         placeholder={t.result_placeholder}
                         className="w-full h-40 p-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-300 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-purple-500 resize-none font-mono text-sm leading-relaxed"
                       />
                    </div>
                 )}
               </div>
             </div>
          </div>
        )}

        {/* --- Text to Prompt View --- */}
        {activeTab === 'text' && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl mb-8 animate-fade-in transition-colors duration-200">
             <div className="flex flex-col md:flex-row gap-6 items-stretch">
               
               {/* Left: Input */}
               <div className="flex-1 flex flex-col">
                 <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">{t.text_input_label}</h2>
                 <div className="flex-grow flex flex-col">
                   <textarea
                      value={textInput}
                      onChange={(e) => setTextInput(e.target.value)}
                      placeholder={t.text_input_placeholder}
                      className="w-full h-64 p-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-300 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-100 dark:focus:ring-purple-900/30 focus:border-purple-500 resize-none font-mono text-sm leading-relaxed shadow-sm transition-all"
                   />
                   
                   {/* Action Buttons */}
                   <div className="mt-4 flex flex-wrap gap-3">
                     <button 
                       onClick={handleTextGenerate}
                       disabled={isTextLoading || !textInput.trim()}
                       className={`
                         flex items-center space-x-2 px-5 py-2 rounded-lg border font-medium transition-all
                         ${isTextLoading 
                            ? 'bg-purple-100 dark:bg-purple-900/40 border-purple-200 dark:border-purple-800 text-purple-400 cursor-wait'
                            : 'bg-purple-50 dark:bg-purple-900/20 border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300 hover:bg-purple-100 dark:hover:bg-purple-900/40 hover:border-purple-300'
                         }
                       `}
                     >
                       {isTextLoading ? <LoadingIcon className="w-4 h-4" /> : <WandIcon className="w-4 h-4" />}
                       <span>{t.magic_enhance}</span>
                     </button>
                     <button className="flex items-center space-x-2 px-5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 font-medium hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-purple-600 dark:hover:text-purple-400 transition-all">
                       <EditIcon className="w-4 h-4" />
                       <span>{t.ai_edit}</span>
                     </button>
                     <button className="flex items-center space-x-2 px-5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 font-medium hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-purple-600 dark:hover:text-purple-400 transition-all">
                       <LangIcon className="w-4 h-4" />
                       <span>{t.translate}</span>
                     </button>
                   </div>
                 </div>
               </div>

               {/* Center Arrow (Desktop) */}
               <div className="hidden md:flex items-center justify-center pt-8">
                 <ChevronsRightIcon className="w-8 h-8 text-purple-600/50 dark:text-purple-400/50" />
               </div>

               {/* Right: Output */}
               <div className="flex-1 flex flex-col">
                 <div className="flex justify-between items-center mb-3">
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">{t.result_label}</h2>
                    <div className="flex space-x-1">
                       <button className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-colors" title="Undo">
                          <RotateCcwIcon className="w-4 h-4" />
                       </button>
                       <button className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-colors" title="Redo">
                          <RotateCwIcon className="w-4 h-4" />
                       </button>
                    </div>
                 </div>
                 <div className="relative flex-grow">
                   <textarea
                      readOnly
                      value={textResult}
                      placeholder={t.result_placeholder}
                      className="w-full h-64 p-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-300 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none resize-none font-mono text-sm leading-relaxed"
                   />
                   {textResult && (
                     <div className="absolute top-4 right-4 flex space-x-2">
                        <button 
                          onClick={copyTextResult}
                          className="bg-white dark:bg-slate-700 p-2 rounded-md shadow-sm border border-slate-200 dark:border-slate-600 hover:border-purple-400 dark:hover:border-purple-400 hover:text-purple-600 dark:hover:text-purple-400 transition-all text-slate-500 dark:text-slate-400"
                          title="Copy"
                        >
                          {textCopied ? <CheckIcon className="w-4 h-4" /> : <CopyIcon className="w-4 h-4" />}
                        </button>
                     </div>
                   )}
                 </div>
               </div>

             </div>
          </div>
        )}

      </main>

      {/* Footer Banner */}
      <div className="bg-yellow-50 dark:bg-yellow-900/10 py-4 text-center border-t border-yellow-100 dark:border-yellow-900/20 mt-auto transition-colors duration-200">
         <p className="text-slate-700 dark:text-slate-300 text-sm">
           {t.footer_text} <span className="font-bold text-purple-700 dark:text-purple-400 cursor-pointer hover:underline">{t.footer_link}</span> {uiLanguage === 'zh' ? '工具进行详细分析。' : ''}
         </p>
      </div>
    </div>
  );
};

export default App;