import React, { useRef, useCallback } from 'react';

interface ImageUploaderProps {
  onImageUpload: (files: File[]) => void;
  isUploading: boolean; // Retained for potential future use, e.g., showing a global "reading files" state.
}

const UploadIcon: React.FC = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
  </svg>
);

const Spinner: React.FC = () => (
    <div className="border-4 border-gray-200 border-t-blue-500 rounded-full w-12 h-12 animate-spin"></div>
);


export const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageUpload, isUploading }) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      onImageUpload(Array.from(files));
    }
  };

  const handleClick = () => {
    inputRef.current?.click();
  };
  
  const handleDragOver = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
  }, []);
  
  const handleDrop = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const files = event.dataTransfer.files;
    if (files && files.length > 0) {
        onImageUpload(Array.from(files));
    }
  }, [onImageUpload]);

  return (
    <div 
      className="bg-white p-8 rounded-xl border-2 border-dashed border-gray-300 text-center cursor-pointer hover:border-blue-500 transition-colors"
      onClick={handleClick}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <input
        type="file"
        ref={inputRef}
        onChange={handleFileChange}
        className="hidden"
        accept="image/png, image/jpeg, image/webp"
        multiple // Allow multiple file selection
      />
      <div className="flex flex-col items-center justify-center space-y-4">
        <UploadIcon />
        <p className="text-gray-600 font-semibold">Choose photos</p>
        <p className="text-sm text-gray-400">or drag and drop them here</p>
      </div>
    </div>
  );
};