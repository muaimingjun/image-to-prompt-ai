import React, { useState, useEffect, useRef } from 'react';
import { XIcon, SparklesIcon, LoadingIcon, PhotoIcon, DownloadIcon, ChevronDownIcon, UploadIcon, TrashIcon, MaximizeIcon } from './Icon';
import { generateImageFromPrompt } from '../services/geminiService';
import { ImageGenModel } from '../types';

interface ImageGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  prompt: string;
  apiKey: string;
}

const ASPECT_RATIOS = [
  { label: '1:1 Square', value: '1:1' },
  { label: '16:9 Landscape', value: '16:9' },
  { label: '9:16 Portrait', value: '9:16' },
  { label: '4:3 Standard', value: '4:3' },
  { label: '3:4 Vertical', value: '3:4' },
];

const RESOLUTIONS = [
  { label: 'Standard (1K)', value: '1K' },
  { label: 'High Def (2K)', value: '2K' },
];

const IMAGE_MODELS: {id: ImageGenModel, name: string}[] = [
  { id: 'gemini-2.5-flash-image', name: 'Gemini 2.5 Flash (Free & Fast)' },
  { id: 'gemini-3-pro-image-preview', name: 'Gemini 3 Pro (High Quality)' },
  { id: 'imagen-4.0-generate-001', name: 'Imagen 3 (Photorealistic)' },
];

const ImageGeneratorModal: React.FC<ImageGeneratorModalProps> = ({ isOpen, onClose, prompt, apiKey }) => {
  const [currentPrompt, setCurrentPrompt] = useState(prompt);
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [resolution, setResolution] = useState('1K');
  const [selectedModel, setSelectedModel] = useState<ImageGenModel>('gemini-2.5-flash-image');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retryMessage, setRetryMessage] = useState<string | null>(null);
  
  // Lightbox State
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  // Reference Image State
  const [refImage, setRefImage] = useState<string | null>(null);
  const [refMimeType, setRefMimeType] = useState<string>('image/png');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setCurrentPrompt(prompt);
  }, [prompt]);

  // Reset state when opening fresh
  useEffect(() => {
    if (isOpen) {
      setGeneratedImage(null);
      setError(null);
      setRetryMessage(null);
      setIsLoading(false);
      setIsLightboxOpen(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setError("Reference image too large (Max 5MB)");
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target?.result as string;
      // Extract base64
      const base64 = result.split(',')[1];
      setRefImage(base64);
      setRefMimeType(file.type);
      setError(null);
    };
    reader.readAsDataURL(file);
  };

  const clearRefImage = () => {
    setRefImage(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const executeGeneration = async (modelToUse: ImageGenModel) => {
    const referenceImageData = refImage ? { data: refImage, mimeType: refMimeType } : undefined;
    return await generateImageFromPrompt(
      currentPrompt, 
      aspectRatio, 
      resolution, 
      apiKey, 
      modelToUse,
      referenceImageData
    );
  };

  const handleGenerate = async () => {
    if (!apiKey) {
      setError("API Key Required");
      return;
    }
    
    setIsLoading(true);
    setError(null);
    setRetryMessage(null);
    setGeneratedImage(null);

    try {
      const imageUrl = await executeGeneration(selectedModel);
      setGeneratedImage(imageUrl);
    } catch (err: any) {
      const msg = err.message || "";
      
      // Automatic Fallback Logic
      if (msg.includes("403") || msg.includes("PERMISSION_DENIED")) {
        if (selectedModel !== 'gemini-2.5-flash-image') {
          setRetryMessage(`Permission denied for ${selectedModel}. Automatically retrying with Gemini 2.5 Flash...`);
          try {
            const fallbackUrl = await executeGeneration('gemini-2.5-flash-image');
            setGeneratedImage(fallbackUrl);
            setSelectedModel('gemini-2.5-flash-image'); // Update UI to show the model that worked
          } catch (fallbackErr: any) {
             setError(fallbackErr.message || "Fallback generation failed.");
          }
        } else {
           // Already on flash, just show error
           setError("Permission denied. Please check your API key.");
        }
      } else {
        setError(msg || "Image generation failed.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = () => {
    if (generatedImage) {
      const link = document.createElement('a');
      link.href = generatedImage;
      link.download = `itgpt-generated-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <>
      {/* Lightbox Overlay */}
      {isLightboxOpen && generatedImage && (
        <div 
          className="fixed inset-0 z-[200] bg-black/95 flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setIsLightboxOpen(false)}
        >
          <button 
            onClick={() => setIsLightboxOpen(false)}
            className="absolute top-4 right-4 text-white/70 hover:text-white transition-colors bg-white/10 hover:bg-white/20 p-2 rounded-full"
          >
            <XIcon className="w-8 h-8" />
          </button>
          <img 
            src={generatedImage} 
            alt="Generated Full Screen" 
            className="max-w-full max-h-full object-contain rounded-sm shadow-2xl cursor-zoom-out"
            onClick={(e) => e.stopPropagation()} // Allow clicking image without closing? Or click to close? Let's just stop prop to avoid accidental close, but button closes.
          />
           <button
             onClick={(e) => {
               e.stopPropagation();
               handleDownload();
             }}
             className="absolute bottom-8 bg-white text-black px-6 py-3 rounded-full font-bold shadow-lg hover:bg-gray-200 transition-colors flex items-center gap-2"
           >
             <DownloadIcon className="w-5 h-5" />
             Download Original
           </button>
        </div>
      )}

      {/* Main Modal */}
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fade-in">
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-5xl border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col md:flex-row h-[90vh] md:h-[800px] max-h-[90vh]">
          
          {/* Left/Top Panel: Controls */}
          <div className="w-full md:w-[350px] p-5 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex flex-col overflow-y-auto flex-shrink-0">
            <div className="flex justify-between items-center mb-5">
               <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                 <PhotoIcon className="w-5 h-5 text-purple-600" />
                 Generate Image
               </h2>
               <button onClick={onClose} className="md:hidden text-slate-500"><XIcon className="w-6 h-6" /></button>
            </div>

            <div className="space-y-5 flex-grow">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Prompt</label>
                <textarea 
                  value={currentPrompt}
                  onChange={(e) => setCurrentPrompt(e.target.value)}
                  className="w-full h-28 p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 outline-none resize-none"
                />
              </div>

              {/* Reference Image Upload */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Reference Image (Optional)</label>
                <div className="relative group">
                  {!refImage ? (
                    <div 
                      onClick={() => fileInputRef.current?.click()}
                      className="border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-lg h-24 flex flex-col items-center justify-center cursor-pointer hover:border-purple-500 hover:bg-purple-50 dark:hover:bg-purple-900/10 transition-all"
                    >
                      <UploadIcon className="w-6 h-6 text-slate-400 mb-1" />
                      <span className="text-xs text-slate-500">Upload Image</span>
                    </div>
                  ) : (
                    <div className="relative rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 h-24 bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                      <img src={`data:${refMimeType};base64,${refImage}`} alt="Reference" className="max-h-full max-w-full object-contain" />
                      <button 
                        onClick={clearRefImage}
                        className="absolute top-1 right-1 bg-black/50 text-white p-1 rounded-full hover:bg-red-500 transition-colors"
                        title="Remove image"
                      >
                        <XIcon className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileChange} 
                    accept="image/*" 
                    className="hidden" 
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4">
                 <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Model</label>
                    <div className="relative">
                      <select
                        value={selectedModel}
                        onChange={(e) => setSelectedModel(e.target.value as ImageGenModel)}
                        className="w-full appearance-none bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 py-2.5 px-3 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                      >
                        {IMAGE_MODELS.map(m => (
                          <option key={m.id} value={m.id}>{m.name}</option>
                        ))}
                      </select>
                      <ChevronDownIcon className="absolute right-3 top-3 w-4 h-4 text-slate-400 pointer-events-none" />
                    </div>
                 </div>

                 <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Aspect Ratio</label>
                    <div className="grid grid-cols-3 gap-2">
                      {ASPECT_RATIOS.map((ratio) => (
                        <button
                          key={ratio.value}
                          onClick={() => setAspectRatio(ratio.value)}
                          className={`px-1 py-2 text-[10px] md:text-xs font-medium rounded-lg border transition-all ${aspectRatio === ratio.value ? 'bg-purple-600 text-white border-purple-600' : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-purple-400'}`}
                        >
                          {ratio.label}
                        </button>
                      ))}
                    </div>
                 </div>

                 {/* Resolution - Only for Gemini 3 Pro */}
                 {selectedModel === 'gemini-3-pro-image-preview' && (
                   <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Resolution</label>
                      <div className="grid grid-cols-2 gap-2">
                        {RESOLUTIONS.map((res) => (
                          <button
                            key={res.value}
                            onClick={() => setResolution(res.value)}
                            className={`px-3 py-2 text-xs font-medium rounded-lg border transition-all ${resolution === res.value ? 'bg-purple-600 text-white border-purple-600' : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-purple-400'}`}
                          >
                            {res.label}
                          </button>
                        ))}
                      </div>
                   </div>
                 )}
              </div>
            </div>

            <div className="pt-6 mt-4 border-t border-slate-200 dark:border-slate-700">
               <button
                 onClick={handleGenerate}
                 disabled={isLoading || (!currentPrompt.trim() && !refImage)}
                 className="w-full py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-purple-500/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transform active:scale-[0.98]"
               >
                 {isLoading ? <LoadingIcon className="w-5 h-5" /> : <SparklesIcon className="w-5 h-5" />}
                 {isLoading ? 'Generating...' : 'Generate'}
               </button>
               {retryMessage && (
                 <div className="mt-3 text-xs text-yellow-600 bg-yellow-50 dark:bg-yellow-900/20 p-2 rounded border border-yellow-100 dark:border-yellow-900 break-words flex items-center">
                   <span className="mr-2">⚠️</span> {retryMessage}
                 </div>
               )}
               {error && (
                 <div className="mt-3 text-xs text-red-500 bg-red-50 dark:bg-red-900/20 p-2 rounded border border-red-100 dark:border-red-900 break-words">
                   {error}
                 </div>
               )}
            </div>
          </div>

          {/* Right/Bottom Panel: Preview */}
          <div className="w-full md:flex-grow bg-slate-100 dark:bg-neutral-900 flex flex-col relative h-[50vh] md:h-auto transition-colors">
             <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-white z-10 hidden md:block bg-black/5 hover:bg-black/10 dark:bg-white/5 dark:hover:bg-white/10 p-2 rounded-full transition-colors"><XIcon className="w-6 h-6" /></button>
             
             <div className="flex-grow flex items-center justify-center p-8 overflow-hidden relative group">
               {generatedImage ? (
                 <div className="relative max-w-full max-h-full">
                   <img 
                     src={generatedImage} 
                     alt="Generated" 
                     className="max-w-full max-h-full object-contain shadow-2xl rounded-lg animate-fade-in-up cursor-zoom-in"
                     onClick={() => setIsLightboxOpen(true)}
                   />
                   <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => setIsLightboxOpen(true)}
                        className="bg-black/50 hover:bg-black/70 text-white p-2 rounded-full backdrop-blur-sm transition-all"
                        title="Zoom"
                      >
                         <MaximizeIcon className="w-5 h-5" />
                      </button>
                   </div>
                 </div>
               ) : (
                 <div className="text-center text-slate-500">
                   {isLoading ? (
                      <div className="flex flex-col items-center animate-pulse">
                         <LoadingIcon className="w-12 h-12 mb-4 text-purple-500" />
                         <p className="text-slate-400 font-light">
                            {retryMessage ? "Retrying with Flash model..." : (refImage ? "Analyzing image & creating variation..." : "Dreaming up your masterpiece...")}
                         </p>
                      </div>
                   ) : (
                      <div className="flex flex-col items-center opacity-40">
                         <PhotoIcon className="w-16 h-16 mb-4" />
                         <p>Image preview will appear here</p>
                      </div>
                   )}
                 </div>
               )}
             </div>

             {generatedImage && (
               <div className="p-4 bg-white/50 dark:bg-black/20 backdrop-blur border-t border-slate-200 dark:border-slate-800 flex justify-end">
                  <button
                    onClick={handleDownload}
                    className="px-4 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold rounded-lg hover:opacity-90 transition-opacity flex items-center gap-2"
                  >
                    <DownloadIcon className="w-4 h-4" />
                    Download Image
                  </button>
               </div>
             )}
          </div>
        </div>
      </div>
    </>
  );
};

export default ImageGeneratorModal;