import React from 'react';
import { HistoryItem } from '../types';
import { XIcon, TrashIcon, RotateCcwIcon, PhotoIcon, VideoIcon, FileTextIcon, ClockIcon, HistoryIcon } from './Icon';

interface HistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  history: HistoryItem[];
  onRestore: (item: HistoryItem) => void;
  onClear: () => void;
  onDelete: (id: string) => void;
}

const HistoryModal: React.FC<HistoryModalProps> = ({ 
  isOpen, 
  onClose, 
  history, 
  onRestore, 
  onClear,
  onDelete 
}) => {
  if (!isOpen) return null;

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString();
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'image': return <PhotoIcon className="w-4 h-4" />;
      case 'video': return <VideoIcon className="w-4 h-4" />;
      case 'text': return <FileTextIcon className="w-4 h-4" />;
      default: return null;
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-end md:items-center justify-end md:justify-center pointer-events-none">
      <div 
        className="fixed inset-0 bg-black/50 backdrop-blur-sm pointer-events-auto transition-opacity" 
        onClick={onClose}
      />
      
      {/* Drawer/Modal Content */}
      <div className="bg-white dark:bg-slate-900 w-full md:w-[500px] h-[85vh] md:h-[90vh] md:rounded-2xl shadow-2xl flex flex-col pointer-events-auto transform transition-transform z-10 md:mr-4">
        {/* Header */}
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm sticky top-0 rounded-t-2xl z-20">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <ClockIcon className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            生成历史 (History)
          </h2>
          <div className="flex items-center gap-2">
            {history.length > 0 && (
              <button 
                onClick={() => {
                  if (window.confirm('确定要清空所有历史记录吗？(Are you sure?)')) {
                    onClear();
                  }
                }}
                className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                title="Clear All"
              >
                <TrashIcon className="w-5 h-5" />
              </button>
            )}
            <button 
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
            >
              <XIcon className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* List */}
        <div className="flex-grow overflow-y-auto p-4 space-y-4">
          {history.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 dark:text-slate-500">
              <HistoryIcon className="w-12 h-12 mb-3 opacity-20" />
              <p>暂无历史记录</p>
              <p className="text-xs">No history found</p>
            </div>
          ) : (
            history.map((item) => (
              <div 
                key={item.id} 
                className="bg-slate-50 dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700 hover:border-purple-300 dark:hover:border-purple-500 transition-all group"
              >
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-700 px-2 py-1 rounded-md">
                    {getTypeIcon(item.type)}
                    <span className="capitalize">{item.type}</span>
                    <span>•</span>
                    <span>{formatDate(item.timestamp)}</span>
                  </div>
                  <button 
                    onClick={(e) => { e.stopPropagation(); onDelete(item.id); }}
                    className="text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <XIcon className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex gap-4 mb-3">
                  {/* Preview Thumbnail */}
                  <div className="w-20 h-20 bg-slate-200 dark:bg-slate-700 rounded-lg overflow-hidden flex-shrink-0 border border-slate-200 dark:border-slate-600">
                    {item.type === 'text' ? (
                       <div className="w-full h-full flex items-center justify-center text-slate-400">
                         <FileTextIcon className="w-8 h-8" />
                       </div>
                    ) : (
                      item.inputPreview.startsWith('data:') ? (
                        <img src={item.inputPreview} alt="Thumbnail" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs p-1 text-center break-words overflow-hidden">
                          {item.inputPreview}
                        </div>
                      )
                    )}
                  </div>

                  {/* Content Preview */}
                  <div className="flex-grow min-w-0">
                    <p className="text-sm text-slate-700 dark:text-slate-300 line-clamp-2 font-medium mb-1">
                      {typeof item.result === 'string' ? item.result : item.result.prompt}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-500 truncate">
                      Model: {item.model || 'N/A'} {item.language ? `| Lang: ${item.language}` : ''}
                    </p>
                  </div>
                </div>

                <button 
                  onClick={() => {
                    onRestore(item);
                    onClose();
                  }}
                  className="w-full py-2 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-lg text-sm font-medium text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900/20 hover:border-purple-200 dark:hover:border-purple-500 transition-all flex items-center justify-center gap-2"
                >
                  <RotateCcwIcon className="w-4 h-4" />
                  重新加载 / Regenerate
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default HistoryModal;