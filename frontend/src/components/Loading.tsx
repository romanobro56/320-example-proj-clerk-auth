{/* created by AI*/}
import React from 'react';
import Image from 'next/image';

interface LoadingProps {
  message?: string;
  size?: 'small' | 'medium' | 'large';
  fullScreen?: boolean;
}

export default function Loading({ 
  message = 'Loading...', 
  size = 'medium',
  fullScreen = false
}: LoadingProps) {
  
  // Determine size based on prop
  const imageSizes = {
    small: 40,
    medium: 60,
    large: 100
  };
  
  const imageSize = imageSizes[size];
  
  // Container classes for full screen or inline loading
  const containerClasses = fullScreen 
    ? "fixed inset-0 bg-white bg-opacity-80 flex items-center justify-center z-50" 
    : "flex flex-col items-center justify-center py-10";

  return (
    <div className={containerClasses}>
      <div className="flex flex-col items-center">
        <div className="relative animate-bounce">
          <div className="absolute inset-0 rounded-full bg-blue-100 blur-md animate-pulse"></div>
          <div className="relative animate-spin [animation-duration:3s]">
            <Image
              src="/Colored_Bug.png"
              alt="Loading"
              width={imageSize}
              height={imageSize}
              className="drop-shadow-lg"
            />
          </div>
        </div>
        
        <div className="mt-4 flex items-center">
          <div className="h-1.5 w-1.5 rounded-full bg-blue-600 animate-bounce [animation-delay:0.2s]"></div>
          <div className="h-1.5 w-1.5 rounded-full bg-blue-600 mx-1 animate-bounce [animation-delay:0.4s]"></div>
          <div className="h-1.5 w-1.5 rounded-full bg-blue-600 animate-bounce [animation-delay:0.6s]"></div>
          <span className="ml-3 text-lg font-medium text-gray-700">{message}</span>
        </div>
      </div>
    </div>
  );
} 