import React, { useRef } from 'react';
import { UploadedFile } from '../types';
import { formatFileSize } from '../utils/fileHelpers';
import { Upload, X, FileText, Image as ImageIcon, FileCode } from 'lucide-react';

interface FileUploaderProps {
  label: string;
  file: UploadedFile | null;
  onFileSelect: (file: File) => void;
  onRemove: () => void;
  disabled?: boolean;
}

export const FileUploader: React.FC<FileUploaderProps> = ({ label, file, onFileSelect, onRemove, disabled }) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleClick = () => {
    if (!disabled) {
      inputRef.current?.click();
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onFileSelect(e.target.files[0]);
    }
    // Reset value to allow selecting the same file again if needed
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  const getIcon = () => {
    if (!file) return <Upload className="w-8 h-8 text-slate-400 mb-2" />;
    if (file.type === 'image') return <ImageIcon className="w-8 h-8 text-blue-500 mb-2" />;
    return <FileText className="w-8 h-8 text-emerald-500 mb-2" />;
  };

  return (
    <div className="flex flex-col w-full h-full">
      <input
        type="file"
        ref={inputRef}
        onChange={handleChange}
        className="hidden"
        accept=".txt,.csv,.json,.js,.jsx,.ts,.tsx,.py,.md,.html,.css,image/*"
      />
      
      {!file ? (
        <div 
          onClick={handleClick}
          className={`
            flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-xl h-48 transition-all cursor-pointer
            ${disabled ? 'bg-slate-100 border-slate-300 opacity-50 cursor-not-allowed' : 'bg-white border-slate-300 hover:border-blue-500 hover:bg-slate-50 shadow-sm'}
          `}
        >
          {getIcon()}
          <span className="font-medium text-slate-600">{label}</span>
          <span className="text-xs text-slate-400 mt-1">Click to upload</span>
        </div>
      ) : (
        <div className="relative flex flex-col items-center justify-center p-6 border border-slate-200 bg-white rounded-xl h-48 shadow-sm group">
          <button 
            onClick={(e) => { e.stopPropagation(); onRemove(); }}
            className="absolute top-2 right-2 p-1 rounded-full bg-slate-100 hover:bg-red-100 text-slate-400 hover:text-red-500 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
          
          {file.type === 'image' && file.content ? (
            <div className="mb-3 h-20 w-auto overflow-hidden rounded border border-slate-100">
               <img src={file.content} alt="Preview" className="h-full w-full object-cover" />
            </div>
          ) : (
             getIcon()
          )}

          <span className="font-semibold text-slate-700 text-center truncate max-w-[90%] block" title={file.file.name}>
            {file.file.name}
          </span>
          <span className="text-xs text-slate-500 mt-1 bg-slate-100 px-2 py-0.5 rounded-full">
            {formatFileSize(file.file.size)}
          </span>
        </div>
      )}
    </div>
  );
};
