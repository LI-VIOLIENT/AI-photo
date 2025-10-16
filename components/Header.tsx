
import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="w-full bg-gray-100/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-10">
      <div className="max-w-2xl mx-auto px-4 py-3">
        <h1 className="text-xl font-semibold text-center text-gray-800">
          AI Photo Editor
        </h1>
      </div>
    </header>
  );
};
