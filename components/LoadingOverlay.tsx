import React from 'react';

const Spinner: React.FC = () => (
  <div className="border-4 border-gray-300 border-t-white rounded-full w-12 h-12 animate-spin"></div>
);

interface LoadingOverlayProps {
  isLoading: boolean;
  text?: string;
}

export const LoadingOverlay: React.FC<LoadingOverlayProps> = ({ isLoading, text = 'Processing...' }) => {
  if (!isLoading) {
    return null;
  }

  return (
    <div 
      className="fixed inset-0 bg-black/60 z-50 flex flex-col items-center justify-center backdrop-blur-sm"
      aria-modal="true"
      role="dialog"
      aria-live="assertive"
    >
      <div className="flex flex-col items-center space-y-4">
        <Spinner />
        <span className="text-white text-lg font-semibold">{text}</span>
      </div>
    </div>
  );
};