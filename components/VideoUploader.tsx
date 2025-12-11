import React, { useCallback, useRef, useState } from 'react';
import { VideoIcon } from './Icon';

interface VideoUploaderProps {
  onVideoSelected: (base64: string, mimeType: string) => void;
  isLoading: boolean;
  currentVideo: string | null;
  mimeType: string;
}

const VideoUploader: React.FC<VideoUploaderProps> = ({ onVideoSelected, isLoading, currentVideo, mimeType }) => {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback((file: File) => {
    if (!file.type.startsWith('video/')) {
      alert('请上传视频文件 (Please upload a video).');
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      alert('文件过大, 请上传小于 20MB 的视频 (Max 20MB for demo).');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      const base64Data = result.split(',')[1];
      onVideoSelected(base64Data, file.type);
    };
    reader.readAsDataURL(file);
  }, [onVideoSelected]);

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const onDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  }, [handleFile]);

  return (
    <div className="h-full w-full">
      <input
        type="file"
        ref={fileInputRef}
        onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
        accept="video/*"
        className="hidden"
      />
      
      {!currentVideo ? (
        <div
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`
            h-full flex flex-col items-center justify-center text-center p-8
            border-2 border-dashed rounded-lg cursor-pointer transition-colors
            dark:border-slate-700
            ${isDragging 
              ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20' 
              : 'border-slate-300 hover:border-purple-400 bg-slate-50/50 dark:bg-slate-800/50 dark:hover:border-purple-500'
            }
          `}
        >
          <div className="w-16 h-16 mb-4 bg-purple-100 dark:bg-purple-900/40 rounded-2xl flex items-center justify-center text-purple-600 dark:text-purple-400">
            <VideoIcon className="w-8 h-8" />
          </div>
          <p className="text-slate-700 dark:text-slate-200 font-medium mb-1">上传视频或拖拽上传</p>
          <p className="text-slate-400 dark:text-slate-500 text-xs">MP4, WebM 等格式, 大小不超过 20MB</p>
        </div>
      ) : (
        <div className="h-full relative rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 flex items-center justify-center group">
          <video 
            src={`data:${mimeType};base64,${currentVideo}`}
            controls
            className="max-w-full max-h-full object-contain p-2"
          />
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
             <button 
               onClick={() => fileInputRef.current?.click()}
               className="bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-4 py-2 rounded-full text-sm font-medium shadow-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors pointer-events-auto"
             >
               更换视频
             </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default VideoUploader;