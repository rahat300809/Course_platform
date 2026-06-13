import React from 'react';
import { LoadingBreadcrumb } from './ui/animated-loading-svg-text-shimmer';

interface LoadingOverlayProps {
  text?: string;
  fullScreen?: boolean;
}

export const LoadingOverlay: React.FC<LoadingOverlayProps> = ({ 
  text = "Loading", 
  fullScreen = false 
}) => {
  return (
    <div className={`flex items-center justify-center ${fullScreen ? 'fixed inset-0 z-50 bg-background/80 backdrop-blur-sm' : 'w-full h-64'}`}>
      <div className="glass p-6 rounded-3xl border-white/10 shadow-2xl">
        <LoadingBreadcrumb text={text} />
      </div>
    </div>
  );
};
