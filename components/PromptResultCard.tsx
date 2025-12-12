import React, { useState } from 'react';
import { PromptResult } from '../types';
import { CopyIcon, CheckIcon, SparklesIcon, PhotoIcon } from './Icon';

interface PromptResultCardProps {
  result: PromptResult;
  onGenerateImage?: () => void;
}

const PromptResultCard: React.FC<PromptResultCardProps> = ({ result, onGenerateImage }) => {
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [copiedNegative, setCopiedNegative] = useState(false);

  const handleCopy = (text: string, setCopied: (val: boolean) => void) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full space-y-6 animate-fade-in-up">
      {/* Main Prompt Section */}
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="bg-slate-50 dark:bg-slate-700/50 px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <SparklesIcon className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            <div className="flex flex-col">
              <h3 className="font-semibold text-slate-800 dark:text-slate-100 leading-tight">提示词 (Prompt)</h3>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            {onGenerateImage && (
              <button
                onClick={onGenerateImage}
                className="flex items-center space-x-1.5 text-sm font-medium text-white bg-purple-600 hover:bg-purple-700 transition-colors px-3 py-1.5 rounded-lg shadow-sm"
              >
                <PhotoIcon className="w-4 h-4" />
                <span>生成图片 (Generate)</span>
              </button>
            )}
            <button
              onClick={() => handleCopy(result.prompt, setCopiedPrompt)}
              className="flex items-center space-x-1.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-purple-600 dark:hover:text-purple-400 transition-colors px-3 py-1.5 rounded-lg hover:bg-white dark:hover:bg-slate-600 border border-transparent hover:border-slate-200 dark:hover:border-slate-500"
            >
              {copiedPrompt ? <CheckIcon className="w-4 h-4" /> : <CopyIcon className="w-4 h-4" />}
              <span>{copiedPrompt ? '已复制 (Copied)' : '复制 (Copy)'}</span>
            </button>
          </div>
        </div>
        <div className="p-6">
          <textarea
            readOnly
            value={result.prompt}
            className="w-full h-32 text-slate-700 dark:text-slate-200 bg-transparent resize-none focus:outline-none text-base leading-relaxed font-mono text-sm"
          />
        </div>
      </div>

      {/* Negative Prompt Section */}
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="bg-slate-50 dark:bg-slate-700/50 px-6 py-3 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
          <h3 className="font-medium text-slate-700 dark:text-slate-300 text-sm uppercase tracking-wide">负面提示词 (Negative Prompt)</h3>
          <button
            onClick={() => handleCopy(result.negative_prompt || "", setCopiedNegative)}
            className="text-slate-500 dark:text-slate-400 hover:text-purple-600 dark:hover:text-purple-400 transition-colors p-1"
            title="Copy Negative Prompt"
          >
             {copiedNegative ? <CheckIcon className="w-4 h-4" /> : <CopyIcon className="w-4 h-4" />}
          </button>
        </div>
        <div className="p-4 bg-slate-50/50 dark:bg-slate-900/30">
           <p className="text-slate-600 dark:text-slate-400 text-sm font-mono break-all">
             {result.negative_prompt || "None"}
           </p>
        </div>
      </div>

      {/* Description & Analysis */}
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden p-6">
        <h3 className="font-semibold text-slate-800 dark:text-slate-100 mb-3 flex items-center">
          图片分析 (Analysis)
        </h3>
        <div className="space-y-4">
          <div>
            <span className="text-xs font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider mb-1 block">中文描述</span>
            <p className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed">{result.description_zh}</p>
          </div>
          <div className="pt-2 border-t border-slate-100 dark:border-slate-700">
            <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1 block">English Analysis</span>
            <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">{result.description}</p>
          </div>
        </div>
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-slate-800 p-5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
           <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider block mb-2">艺术风格 (Art Style)</span>
           <p className="text-slate-800 dark:text-slate-200 font-medium">{result.art_style}</p>
        </div>
        <div className="bg-white dark:bg-slate-800 p-5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
           <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider block mb-2">媒介 (Medium)</span>
           <p className="text-slate-800 dark:text-slate-200 font-medium">{result.medium}</p>
        </div>
      </div>

      {/* Tags Section */}
      <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
        <h3 className="font-medium text-slate-700 dark:text-slate-300 mb-4 flex items-center">
           标签 (Tags)
           <span className="ml-2 bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 text-xs px-2 py-0.5 rounded-full">{result.tags.length}</span>
        </h3>
        <div className="flex flex-wrap gap-2">
          {result.tags.map((tag, idx) => (
            <span 
              key={idx} 
              className="px-3 py-1 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-sm rounded-full border border-slate-200 dark:border-slate-600 hover:bg-purple-50 dark:hover:bg-purple-900/30 hover:text-purple-700 dark:hover:text-purple-300 hover:border-purple-200 dark:hover:border-purple-800 transition-colors cursor-default"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PromptResultCard;