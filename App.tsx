// Fix: This file was incomplete. Implementing the full App component.
import React, { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { ImageUploader } from './components/ImageUploader';
import { ImageDisplay } from './components/ImageDisplay';
import { PromptControls } from './components/PromptControls';
import { fileToGenerativePart } from './utils/fileUtils';
import { editImageWithGemini } from './services/geminiService';
import type { Part } from '@google/genai';

export interface ImageFile {
  id: string;
  file: File;
  originalSrc: string;
  editedSrc: string | null;
  isSelected: boolean;
  status: 'idle' | 'processing' | 'success' | 'error';
  errorMessage?: string;
}

export type DownloadQuality = 'low' | 'medium' | 'high';

const App: React.FC = () => {
  const [images, setImages] = useState<ImageFile[]>([]);
  const [prompt, setPrompt] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [abortController, setAbortController] = useState<AbortController | null>(null);
  const [downloadQuality, setDownloadQuality] = useState<DownloadQuality>('medium');


  const handleImageUpload = useCallback((uploadedFiles: File[]) => {
    const newImages: ImageFile[] = uploadedFiles.map(file => ({
      id: `${file.name}-${file.lastModified}-${Math.random()}`,
      file,
      originalSrc: URL.createObjectURL(file),
      editedSrc: null,
      isSelected: true, // Auto-select new images
      status: 'idle',
    }));
    setImages(prevImages => [...prevImages, ...newImages]);
  }, []);

  useEffect(() => {
    const handleServiceWorkerMessage = (event: MessageEvent) => {
      if (event.data && event.data.type === 'shared-files') {
        const files = event.data.files as File[];
        if (files && files.length > 0) {
          handleImageUpload(files);
        }
      }
    };
    navigator.serviceWorker.addEventListener('message', handleServiceWorkerMessage);
    return () => {
      navigator.serviceWorker.removeEventListener('message', handleServiceWorkerMessage);
    };
  }, [handleImageUpload]);
  
  // Cleanup object URLs on unmount
  useEffect(() => {
    return () => {
      images.forEach(image => URL.revokeObjectURL(image.originalSrc));
    }
  }, [images]);

  const handleImageSelect = (id: string) => {
    setImages(prevImages =>
      prevImages.map(image =>
        image.id === id ? { ...image, isSelected: !image.isSelected } : image
      )
    );
  };

  const handleImageDelete = (id: string) => {
    setImages(prevImages => {
      const imageToDelete = prevImages.find(img => img.id === id);
      if (imageToDelete) {
        URL.revokeObjectURL(imageToDelete.originalSrc);
      }
      return prevImages.filter(image => image.id !== id);
    });
  };

  const handleSelectAll = () => {
    setImages(prevImages =>
      prevImages.map(image => ({ ...image, isSelected: true }))
    );
  };

  const handleDeselectAll = () => {
    setImages(prevImages =>
      prevImages.map(image => ({ ...image, isSelected: false }))
    );
  };
  
  const handleClear = () => {
    images.forEach(image => URL.revokeObjectURL(image.originalSrc));
    setImages([]);
    setPrompt('');
    setIsLoading(false);
    if (abortController) {
        abortController.abort();
        setAbortController(null);
    }
  };

  const handleCancelEdit = () => {
    if (abortController) {
      abortController.abort();
      setImages(currentImages =>
        currentImages.map(img =>
          img.status === 'processing' ? { ...img, status: 'idle' } : img
        )
      );
      setIsLoading(false);
      setAbortController(null);
    }
  };

  const handleEditImages = async () => {
    const selectedImages = images.filter(img => img.isSelected && img.status !== 'processing');
    if (selectedImages.length === 0 || !prompt.trim()) {
      return;
    }

    setIsLoading(true);
    const controller = new AbortController();
    setAbortController(controller);
    
    for (const image of selectedImages) {
      if (controller.signal.aborted) {
        break;
      }
      
      // Set status to processing for the current image
      setImages(currentImages =>
        currentImages.map(img =>
          img.id === image.id ? { ...img, status: 'processing' } : img
        )
      );

      try {
        const imagePart: Part = await fileToGenerativePart(image.file);
        const editedBase64 = await editImageWithGemini(imagePart, prompt);

        // Check again for cancellation before applying the result
        if (controller.signal.aborted) break;

        setImages(currentImages =>
          currentImages.map(img =>
            img.id === image.id
              ? { ...img, editedSrc: `data:${image.file.type};base64,${editedBase64}`, status: 'success', isSelected: false }
              : img
          )
        );
      } catch (error) {
         if (controller.signal.aborted) break;
         console.error(`Failed to edit image ${image.file.name}:`, error);
         const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
         setImages(currentImages =>
           currentImages.map(img =>
             img.id === image.id ? { ...img, status: 'error', errorMessage, isSelected: false } : img
           )
         );
      }
    }
    
    setIsLoading(false);
    setAbortController(null);
  };
  
  const downloadImage = (imageUrl: string, originalFileName: string, quality: DownloadQuality) => {
    const qualityMap = {
      low: 0.5,
      medium: 0.75,
      high: 0.92,
    };
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(img, 0, 0);
      const dataUrl = canvas.toDataURL('image/jpeg', qualityMap[quality]);
      const link = document.createElement('a');
      link.href = dataUrl;
      const originalName = originalFileName.substring(0, originalFileName.lastIndexOf('.'));
      link.download = `edited-${originalName}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    };
    img.src = imageUrl;
  };

  const handleDownloadAll = () => {
    const successfulImages = images.filter(img => img.status === 'success' && img.editedSrc);
    successfulImages.forEach((image, index) => {
      setTimeout(() => {
        downloadImage(image.editedSrc!, image.file.name, downloadQuality);
      }, index * 200); // Stagger downloads to prevent browser issues
    });
  };

  const handleDownloadSingle = (id: string) => {
    const image = images.find(img => img.id === id);
    if (image && image.editedSrc) {
      downloadImage(image.editedSrc, image.file.name, downloadQuality);
    }
  };

  const successfulImageCount = images.filter(img => img.status === 'success').length;

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      <Header />
      <main className="max-w-4xl mx-auto p-4 sm:p-6">
        <div className="space-y-6">
          {images.length === 0 ? (
            <ImageUploader onImageUpload={handleImageUpload} isUploading={false} />
          ) : (
            <>
              <PromptControls
                prompt={prompt}
                setPrompt={setPrompt}
                onEdit={handleEditImages}
                onClear={handleClear}
                isLoading={isLoading}
                imageCount={images.length}
                selectedImageCount={images.filter(img => img.isSelected).length}
                onSelectAll={handleSelectAll}
                onDeselectAll={handleDeselectAll}
                onCancelEdit={handleCancelEdit}
                onDownloadAll={handleDownloadAll}
                successfulImageCount={successfulImageCount}
                downloadQuality={downloadQuality}
                setDownloadQuality={setDownloadQuality}
              />
              <ImageDisplay
                images={images}
                onImageSelect={handleImageSelect}
                onImageDelete={handleImageDelete}
                onDownloadImage={handleDownloadSingle}
              />
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;