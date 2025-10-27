
import React from 'react';

interface LoadingSpinnerProps {
  message?: string | null;
  size?: 'sm' | 'md';
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ message = "AI is thinking...", size = 'md' }) => {
  const sizeClasses = size === 'sm' ? 'w-2 h-2' : 'w-2.5 h-2.5';
  return (
    <div className="flex items-center space-x-2">
      <div className={`${sizeClasses} bg-slate-400 rounded-full animate-bounce`} style={{ animationDelay: '0s' }}></div>
      <div className={`${sizeClasses} bg-slate-400 rounded-full animate-bounce`} style={{ animationDelay: '0.2s' }}></div>
      <div className={`${sizeClasses} bg-slate-400 rounded-full animate-bounce`} style={{ animationDelay: '0.4s' }}></div>
      {message && <span className="text-sm text-slate-500 dark:text-slate-400">{message}</span>}
    </div>
  );
};

export default LoadingSpinner;