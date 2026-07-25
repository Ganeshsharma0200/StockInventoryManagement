'use client';

import { useState, useRef, useCallback, type DragEvent } from 'react';
import { cn, formatFileSize } from '@/lib/utils';

interface UploadZoneProps {
  onFileSelect: (file: File) => void;
  disabled?: boolean;
}

const ACCEPTED_TYPES = ['video/mp4', 'video/quicktime', 'video/x-msvideo', 'video/webm'];
const MAX_SIZE_BYTES = 2 * 1024 * 1024 * 1024; // 2GB

export default function UploadZone({ onFileSelect, disabled = false }: UploadZoneProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const validateAndSelect = useCallback(
    (file: File) => {
      setError(null);

      if (!ACCEPTED_TYPES.includes(file.type)) {
        setError('Invalid file type. Please upload MP4, MOV, AVI, or WebM files.');
        return;
      }

      if (file.size > MAX_SIZE_BYTES) {
        setError(`File too large. Maximum size is ${formatFileSize(MAX_SIZE_BYTES)}.`);
        return;
      }

      onFileSelect(file);
    },
    [onFileSelect]
  );

  const handleDragOver = useCallback((e: DragEvent) => {
    e.preventDefault();
    if (!disabled) setIsDragOver(true);
  }, [disabled]);

  const handleDragLeave = useCallback((e: DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback(
    (e: DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);
      if (disabled) return;

      const file = e.dataTransfer.files[0];
      if (file) validateAndSelect(file);
    },
    [disabled, validateAndSelect]
  );

  const handleClick = () => {
    if (!disabled) inputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) validateAndSelect(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-3">
      <div
        onClick={handleClick}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          'relative flex flex-col items-center justify-center gap-5 p-16 rounded-2xl border-2 border-dashed cursor-pointer transition-all duration-300',
          'bg-[rgba(255,255,255,0.02)] backdrop-blur-sm',
          isDragOver
            ? 'border-primary bg-primary/10 shadow-[0_0_30px_rgba(139,92,246,0.15)] scale-[1.01]'
            : 'border-[rgba(255,255,255,0.1)] hover:border-[rgba(139,92,246,0.4)] hover:bg-[rgba(255,255,255,0.04)]',
          disabled && 'opacity-50 cursor-not-allowed',
          error && 'border-error/40'
        )}
      >
        {/* Upload icon */}
        <div
          className={cn(
            'flex items-center justify-center w-20 h-20 rounded-2xl transition-all duration-300',
            isDragOver
              ? 'bg-gradient-to-br from-violet-500 to-indigo-600 text-white scale-110 shadow-lg shadow-primary/30'
              : 'bg-[rgba(255,255,255,0.06)] border border-[rgba(255,255,255,0.08)] text-muted-foreground'
          )}
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
            <polyline points="17,8 12,3 7,8" />
            <line x1="12" y1="3" x2="12" y2="15" />
          </svg>
        </div>

        {/* Text */}
        <div className="text-center">
          <p className="text-base font-semibold text-foreground">
            {isDragOver ? 'Drop your video here' : 'Drag & drop your video or click to browse'}
          </p>
          <p className="text-sm text-muted-foreground mt-2">
            MP4, MOV, AVI, WebM — up to {formatFileSize(MAX_SIZE_BYTES)}
          </p>
        </div>

        {/* File type badges */}
        <div className="flex items-center gap-2 mt-1">
          {['MP4', 'MOV', 'AVI', 'WebM'].map((type) => (
            <span
              key={type}
              className="px-3 py-1 rounded-lg bg-[rgba(255,255,255,0.06)] border border-[rgba(255,255,255,0.08)] text-xs font-mono text-muted-foreground"
            >
              .{type.toLowerCase()}
            </span>
          ))}
        </div>

        {/* Hidden file input */}
        <input
          ref={inputRef}
          type="file"
          accept="video/mp4,video/quicktime,video/x-msvideo,video/webm"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>

      {/* Error message */}
      {error && (
        <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-error/10 border border-error/20">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-error-light shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <line x1="15" y1="9" x2="9" y2="15" />
            <line x1="9" y1="9" x2="15" y2="15" />
          </svg>
          <p className="text-sm text-error-light">{error}</p>
        </div>
      )}
    </div>
  );
}
