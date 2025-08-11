'use client';

import { memo } from 'react';

interface StatusBarProps {
  wordCount: number;
  characterCount: number;
  vimMode?: 'insert' | 'normal' | 'visual';
  isConnected?: boolean;
  lastSaved?: Date | null;
}

export const StatusBar = memo(function StatusBar({ 
  wordCount, 
  characterCount, 
  vimMode = 'insert',
  isConnected = true,
  lastSaved 
}: StatusBarProps) {
  const formatLastSaved = (date: Date | null) => {
    if (!date) return '';
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    
    if (diff < 60000) return 'Saved just now';
    if (diff < 3600000) return `Saved ${Math.floor(diff / 60000)}m ago`;
    return `Saved at ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  };

  return (
    <div className="safe-bottom flex items-center justify-between px-4 py-1 bg-cream-50 border-t border-sage-100 text-xs text-sage-500">
      <div className="flex items-center space-x-4">
        {vimMode && (
          <span className="px-1.5 py-0.5 bg-sage-100 text-sage-600 rounded text-xs font-medium uppercase">
            {vimMode}
          </span>
        )}
        
        {!isConnected && (
          <span className="w-2 h-2 bg-coral-400 rounded-full" title="Offline" />
        )}
      </div>

      <div className="flex items-center space-x-4">
        {lastSaved && (
          <span className="hidden md:inline text-xs">
            {formatLastSaved(lastSaved)}
          </span>
        )}
        
        <span>
          {wordCount} {wordCount === 1 ? 'word' : 'words'}
        </span>
        <span className="hidden sm:inline">
          {characterCount} {characterCount === 1 ? 'character' : 'characters'}
        </span>
      </div>
    </div>
  );
});