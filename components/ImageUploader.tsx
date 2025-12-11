import React, { useCallback, useEffect, useRef, useState } from 'react';
import { PhotoIcon, UploadIcon } from './Icon';

interface ImageUploaderProps {
  onImageSelected: (base64: string, mimeType: string) => void;
  isLoading: boolean;
  currentImage: string | null;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageSelected, isLoading, currentImage }) => {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('请上传图片文件 (Please upload an image).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert('文件过大, 请上传小于 5MB 的图片 (Max 5MB).');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      const base64Data = result.split(',')[1];
      onImageSelected(base64Data, file.type);
    };
    reader.readAsDataURL(file);
  }, [onImageSelected]);

  // Handle Paste Event
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (items) {
        for (let i = 0; i < items.length; i++) {
          if (items[i].type.indexOf('image') !== -1) {
            const blob = items[i].getAsFile();
            if (blob) {
              handleFile(blob);
            }
            break; // Stop after finding the first image
          }
        }
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => {
      window.removeEventListener('paste', handlePaste);
    };
  }, [handleFile]);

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
        accept="image/*"
        className="hidden"
      />
      
      {!currentImage ? (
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
            <PhotoIcon className="w-8 h-8" />
          </div>
          <p className="text-slate-700 dark:text-slate-200 font-medium mb-1">上传一张照片或拖拽上传</p>
          <p className="text-slate-400 dark:text-slate-500 text-xs">PNG, JPG, or WEBP 格式, 大小不超过 4MB</p>
          <p className="text-slate-400 dark:text-slate-500 text-xs mt-2">支持 Ctrl+V 粘贴</p>
        </div>
      ) : (
        <div className="h-full relative rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 flex items-center justify-center group">
          <img 
            src={`data:image/jpeg;base64,${currentImage}`}
            alt="Preview" 
            className="max-w-full max-h-full object-contain p-2"
          />
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
             <button 
               onClick={() => fileInputRef.current?.click()}
               className="bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-4 py-2 rounded-full text-sm font-medium shadow-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
             >
               更换图片
             </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageUploader;