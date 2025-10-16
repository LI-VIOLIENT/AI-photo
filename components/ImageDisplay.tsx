// Fix: This file was incomplete. Implementing the full ImageDisplay component.
import React from 'react';
import type { ImageFile } from '../App';

interface ImageDisplayProps {
  images: ImageFile[];
  onImageSelect: (id: string) => void;
  onImageDelete: (id: string) => void;
  onDownloadImage: (id: string) => void;
}

const DeleteIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
      <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
    </svg>
);

const DownloadIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
    </svg>
);


const Spinner: React.FC = () => (
  <div className="border-2 border-gray-400 border-t-white rounded-full w-6 h-6 animate-spin"></div>
);

const ErrorIcon: React.FC = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-red-400" viewBox="0 0 20 20" fill="currentColor">
    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
  </svg>
);


const ImageCard: React.FC<{
  image: ImageFile;
  onImageSelect: (id: string) => void;
  onImageDelete: (id: string) => void;
  onDownloadImage: (id: string) => void;
}> = ({ image, onImageSelect, onImageDelete, onDownloadImage }) => {
  const isProcessing = image.status === 'processing';

  return (
    <div className={`relative group bg-white rounded-lg shadow-md overflow-hidden border-2 transition-all hover:shadow-xl ${image.isSelected ? 'border-blue-500 ring-2 ring-blue-500/50' : 'border-transparent'}`}>
      <div className="absolute top-2 left-2 z-10">
        <input
          type="checkbox"
          checked={image.isSelected}
          onChange={() => onImageSelect(image.id)}
          className="form-checkbox h-6 w-6 text-blue-600 bg-white/50 backdrop-blur-sm border-gray-300 rounded focus:ring-blue-500 transition cursor-pointer"
          disabled={isProcessing}
        />
      </div>
      <button
        onClick={() => onImageDelete(image.id)}
        className="absolute top-2 right-2 z-10 bg-black/40 text-white rounded-full p-1.5 opacity-0 group-hover:opacity-100 hover:bg-red-500 transition-all"
        aria-label="Delete image"
        disabled={isProcessing}
      >
        <DeleteIcon />
      </button>

      <div className={`grid grid-cols-2 gap-px bg-gray-200 ${!isProcessing ? 'cursor-pointer' : ''}`} onClick={() => !isProcessing && onImageSelect(image.id)}>
        <div className="relative">
          <img src={image.originalSrc} alt="Original" className="w-full h-full object-cover aspect-square" />
          <div className="absolute bottom-0 left-0 bg-black/50 text-white text-xs px-2 py-1 rounded-tr-md">Original</div>
        </div>
        <div className="relative bg-gray-100 flex items-center justify-center">
          {image.editedSrc ? (
            <>
              <img src={image.editedSrc} alt="Edited" className="w-full h-full object-cover aspect-square" />
              <div className="absolute bottom-0 left-0 bg-blue-600/70 text-white text-xs px-2 py-1 rounded-tr-md">Edited</div>
            </>
          ) : (
            <div className="text-center p-4">
              <span className="text-gray-500 text-sm">No edit yet</span>
            </div>
          )}
        </div>
      </div>
      {image.status === 'processing' && (
        <div className="absolute inset-0 bg-black/70 backdrop-blur-sm flex flex-col items-center justify-center space-y-2 z-20">
          <Spinner />
          <span className="text-white text-sm font-semibold">Processing...</span>
        </div>
      )}
       {image.status === 'error' && (
        <div className="absolute inset-x-0 bottom-0 bg-red-50 p-2 z-20 border-t border-red-200">
          <div className="flex items-start gap-2">
            <ErrorIcon/>
            <p className="text-xs text-red-700 break-all" title={image.errorMessage}>
                <strong>Error:</strong> {image.errorMessage}
            </p>
          </div>
        </div>
      )}
      <div className="p-2 bg-white border-b border-gray-200">
        <p className="text-xs text-gray-500 truncate" title={image.file.name}>{image.file.name}</p>
      </div>

      {image.status === 'success' && image.editedSrc && (
        <div className="p-2 bg-gray-50 flex items-center justify-center">
            <button 
              onClick={() => onDownloadImage(image.id)} 
              className="flex items-center gap-1.5 bg-green-500 text-white text-xs font-bold py-1.5 px-3 rounded-lg hover:bg-green-600 transition-colors disabled:bg-green-300 w-full justify-center"
              disabled={isProcessing}
            >
              <DownloadIcon />
              <span>Download</span>
            </button>
        </div>
      )}

    </div>
  );
};


export const ImageDisplay: React.FC<ImageDisplayProps> = ({ images, onImageSelect, onImageDelete, onDownloadImage }) => {
  if (images.length === 0) {
    return null;
  }
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {images.map(image => (
        <ImageCard 
          key={image.id}
          image={image}
          onImageSelect={onImageSelect}
          onImageDelete={onImageDelete}
          onDownloadImage={onDownloadImage}
        />
      ))}
    </div>
  );
};