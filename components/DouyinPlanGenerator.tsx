import React, { useState } from 'react';
import { SparklesIcon, LoadingIcon, TrendingUpIcon, CopyIcon, CheckIcon, RotateCcwIcon, FileTextIcon } from './Icon';
import ReactMarkdown from 'react-markdown'; // Assuming react-markdown is not available, we will use a simple whitespace-pre-wrap div or simple formatting. Since index.html doesn't import it, I'll use simple text formatting. 

// Note: Since we don't have react-markdown in importmap, we will use a simple display component.
// If you want markdown support, you should add it to importmap, but for now I'll use a basic formatter.

interface DouyinPlanGeneratorProps {
  onGenerate: (niche: string, element: string, target: string) => Promise<string | undefined>;
  isLoading: boolean;
}

const NICHES = [
  '💃 舞蹈/手势舞 (Dance)', 
  '🎭 剧情/反差 (Drama)', 
  '💄 变装/美妆 (Beauty)', 
  '🐱 萌宠 (Pets)', 
  '🤣 搞笑/段子 (Humor)', 
  '📚 知识/口播 (Edu)', 
  '🎵 音乐/翻唱 (Music)'
];

const ELEMENTS = [
  '魔性BGM卡点', '特定滤镜/特效', '前后反差剪辑', '固定文案模板', '简单动作重复', '合拍/跟拍互动'
];

const DouyinPlanGenerator: React.FC<DouyinPlanGeneratorProps> = ({ onGenerate, isLoading }) => {
  const [niche, setNiche] = useState(NICHES[0]);
  const [element, setElement] = useState(ELEMENTS[0]);
  const [targetAudience, setTargetAudience] = useState('');
  const [result, setResult] = useState('');
  const [copied, setCopied] = useState(false);

  const handleSubmit = async () => {
    if (!targetAudience.trim()) {
       // Optional: Add default audience if empty
    }
    const plan = await onGenerate(niche, element, targetAudience || '泛娱乐人群');
    if (plan) {
      setResult(plan);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClear = () => {
    setResult('');
    setTargetAudience('');
  };

  return (
    <div className="flex flex-col lg:flex-row gap-8 animate-fade-in">
      {/* Left: Input Form */}
      <div className="w-full lg:w-1/3 space-y-6">
        <div className="bg-white dark:bg-slate-900 rounded-xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-6">
            <TrendingUpIcon className="w-5 h-5 text-purple-600" />
            策划参数配置
          </h3>

          <div className="space-y-5">
            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
                1. 选择赛道 (Niche)
              </label>
              <div className="relative">
                <select 
                  value={niche} 
                  onChange={(e) => setNiche(e.target.value)}
                  className="w-full appearance-none bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-purple-500 outline-none"
                >
                  {NICHES.map(n => <option key={n} value={n}>{n}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
                2. 核心玩法元素 (Core Element)
              </label>
              <div className="relative">
                <select 
                  value={element} 
                  onChange={(e) => setElement(e.target.value)}
                  className="w-full appearance-none bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-purple-500 outline-none"
                >
                  {ELEMENTS.map(e => <option key={e} value={e}>{e}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
                3. 目标人群 (Target Audience)
              </label>
              <input 
                type="text" 
                value={targetAudience}
                onChange={(e) => setTargetAudience(e.target.value)}
                placeholder="例如：大学生、宝妈、上班族..."
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-purple-500 outline-none placeholder-slate-400"
              />
            </div>

            <button
              onClick={handleSubmit}
              disabled={isLoading}
              className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold rounded-xl shadow-lg shadow-purple-500/20 transition-all flex items-center justify-center gap-2 mt-4"
            >
              {isLoading ? <LoadingIcon className="w-5 h-5" /> : <SparklesIcon className="w-5 h-5" />}
              {isLoading ? '策划生成中...' : '生成玩法全案'}
            </button>
          </div>
        </div>

        <div className="bg-blue-50 dark:bg-blue-900/10 rounded-xl p-5 border border-blue-100 dark:border-blue-900/30 text-sm text-blue-800 dark:text-blue-300">
           <p className="font-bold mb-2">💡 什么是“玩法合伙人”？</p>
           <p className="leading-relaxed opacity-90">
             核心在于<b>“跟拍率”</b>。你的策划不仅要好玩，还要让别人容易模仿。AI 将为您生成包含互动逻辑、推广节奏的完整方案。
           </p>
        </div>
      </div>

      {/* Right: Result Display */}
      <div className="w-full lg:w-2/3 flex flex-col">
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col h-full min-h-[500px] overflow-hidden">
          {/* Header */}
          <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-800/30">
            <div className="flex items-center gap-2 font-bold text-slate-700 dark:text-slate-200">
              <FileTextIcon className="w-5 h-5" />
              <span>策划方案预览</span>
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={handleClear}
                className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                title="Clear"
              >
                <RotateCcwIcon className="w-4 h-4" />
              </button>
              <button 
                onClick={handleCopy}
                disabled={!result}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-lg hover:border-purple-500 hover:text-purple-600 transition-all shadow-sm"
              >
                {copied ? <CheckIcon className="w-3 h-3" /> : <CopyIcon className="w-3 h-3" />}
                {copied ? '已复制' : '复制方案'}
              </button>
            </div>
          </div>

          {/* Content Area */}
          <div className="flex-grow p-8 overflow-y-auto bg-slate-50 dark:bg-black/20">
             {result ? (
               <div className="prose prose-slate dark:prose-invert max-w-none">
                  {/* Simple Markdown-like rendering */}
                  {result.split('\n').map((line, i) => {
                    if (line.startsWith('# ')) return <h1 key={i} className="text-2xl font-bold mb-4 text-purple-700 dark:text-purple-400 border-b border-purple-100 dark:border-purple-900/30 pb-2">{line.replace('# ', '')}</h1>;
                    if (line.startsWith('## ')) return <h2 key={i} className="text-xl font-bold mt-6 mb-3 text-slate-800 dark:text-slate-100">{line.replace('## ', '')}</h2>;
                    if (line.startsWith('- ')) return <li key={i} className="ml-4 mb-1 text-slate-700 dark:text-slate-300 list-disc">{line.replace('- ', '')}</li>;
                    if (line.trim() === '') return <div key={i} className="h-2"></div>;
                    return <p key={i} className="mb-2 text-slate-600 dark:text-slate-400 leading-relaxed">{line}</p>;
                  })}
               </div>
             ) : (
               <div className="h-full flex flex-col items-center justify-center text-slate-400 dark:text-slate-500 opacity-60">
                 {isLoading ? (
                   <div className="flex flex-col items-center animate-pulse">
                     <LoadingIcon className="w-12 h-12 mb-4 text-purple-500" />
                     <p>AI 正在拆解爆款逻辑...</p>
                   </div>
                 ) : (
                   <>
                     <TrendingUpIcon className="w-16 h-16 mb-4" />
                     <p>左侧配置参数，生成抖音玩法全案</p>
                   </>
                 )}
               </div>
             )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DouyinPlanGenerator;