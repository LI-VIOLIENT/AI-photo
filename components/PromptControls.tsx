import React from 'react';
import type { DownloadQuality } from '../App';

interface PromptControlsProps {
  prompt: string;
  setPrompt: (prompt: string) => void;
  onEdit: () => void;
  onClear: () => void;
  isLoading: boolean;
  imageCount: number;
  selectedImageCount: number;
  onSelectAll: () => void;
  onDeselectAll: () => void;
  onCancelEdit: () => void;
  onDownloadAll: () => void;
  successfulImageCount: number;
  downloadQuality: DownloadQuality;
  setDownloadQuality: (quality: DownloadQuality) => void;
}

const SparkleIcon: React.FC = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
    <path fillRule="evenodd" d="M10 3a1 1 0 011 1v2.586l1.293-1.293a1 1 0 111.414 1.414L12.414 8H15a1 1 0 110 2h-2.586l1.293 1.293a1 1 0 11-1.414 1.414L11 11.414V14a1 1 0 11-2 0v-2.586l-1.293 1.293a1 1 0 11-1.414-1.414L7.586 10H5a1 1 0 110-2h2.586L6.293 6.707a1 1 0 011.414-1.414L9 6.586V4a1 1 0 011-1z" clipRule="evenodd" />
  </svg>
);

const StopIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8 7a1 1 0 00-1 1v4a1 1 0 002 0V8a1 1 0 00-1-1zm4 0a1 1 0 00-1 1v4a1 1 0 002 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
    </svg>
);

const DownloadIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
    </svg>
);


export const PromptControls: React.FC<PromptControlsProps> = ({ 
  prompt, 
  setPrompt, 
  onEdit, 
  onClear, 
  isLoading, 
  imageCount,
  selectedImageCount,
  onSelectAll,
  onDeselectAll,
  onCancelEdit,
  onDownloadAll,
  successfulImageCount,
  downloadQuality,
  setDownloadQuality,
}) => {

  return (
    <div className="space-y-4">
      <textarea
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        placeholder="e.g., 'Add a birthday hat to all images'"
        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-shadow resize-none"
        rows={2}
        disabled={isLoading}
      />
      <div className="flex flex-col sm:flex-row gap-2">
        {isLoading ? (
            <button
                onClick={onCancelEdit}
                className="w-full sm:w-auto flex-grow flex items-center justify-center gap-2 bg-red-500 text-white font-bold py-3 px-4 rounded-lg hover:bg-red-600 transition-colors"
            >
                <StopIcon />
                <span>Stop Processing</span>
            </button>
        ) : (
            <button
                onClick={onEdit}
                disabled={!prompt.trim() || selectedImageCount === 0}
                className="w-full sm:w-auto flex-grow flex items-center justify-center gap-2 bg-blue-500 text-white font-bold py-3 px-4 rounded-lg hover:bg-blue-600 disabled:bg-blue-300 disabled:cursor-not-allowed transition-colors"
            >
                <SparkleIcon />
                <span>{`Edit Selected (${selectedImageCount})`}</span>
            </button>
        )}
        <button
            onClick={onClear}
            disabled={isLoading}
            className="w-full sm:w-auto bg-gray-200 text-gray-700 font-semibold py-3 px-4 rounded-lg hover:bg-gray-300 disabled:opacity-50 transition-colors"
        >
          Start Over
        </button>
      </div>
      {imageCount > 0 && !isLoading && (
        <div className="flex items-center justify-center gap-4">
            <button
                onClick={onSelectAll}
                className="text-sm font-semibold text-blue-600 hover:text-blue-800 disabled:text-gray-400 transition-colors"
            >
              Select All
            </button>
            <span className="text-gray-300">|</span>
            <button
                onClick={onDeselectAll}
                className="text-sm font-semibold text-blue-600 hover:text-blue-800 disabled:text-gray-400 transition-colors"
            >
              Deselect All
            </button>
        </div>
      )}
      {successfulImageCount > 0 && !isLoading && (
        <div className="bg-white p-3 rounded-lg border border-gray-200 space-y-3">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
             <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-gray-600">Download Quality:</span>
                <div className="inline-flex rounded-md shadow-sm" role="group">
                    <button type="button" onClick={() => setDownloadQuality('low')} className={`px-3 py-1.5 text-sm font-medium border rounded-l-lg transition-colors ${downloadQuality === 'low' ? 'bg-blue-500 text-white border-blue-500 z-10' : 'bg-white text-gray-900 border-gray-200 hover:bg-gray-100'}`}>
                    Low
                    </button>
                    <button type="button" onClick={() => setDownloadQuality('medium')} className={`px-3 py-1.5 text-sm font-medium border-t border-b transition-colors ${downloadQuality === 'medium' ? 'bg-blue-500 text-white border-blue-500 z-10' : 'bg-white text-gray-900 border-gray-200 hover:bg-gray-100'}`}>
                    Med
                    </button>
                    <button type="button" onClick={() => setDownloadQuality('high')} className={`px-3 py-1.5 text-sm font-medium border rounded-r-lg transition-colors ${downloadQuality === 'high' ? 'bg-blue-500 text-white border-blue-500 z-10' : 'bg-white text-gray-900 border-gray-200 hover:bg-gray-100'}`}>
                    High
                    </button>
                </div>
            </div>
            <button 
              onClick={onDownloadAll} 
              className="w-full sm:w-auto flex items-center justify-center gap-2 bg-green-500 text-white text-sm font-bold py-2 px-4 rounded-lg hover:bg-green-600 transition-colors disabled:bg-green-300"
            >
              <DownloadIcon />
              <span>{`Download All (${successfulImageCount})`}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};