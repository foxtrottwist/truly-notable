'use client';

import React, { useState, useEffect } from 'react';
import { Settings, Search, Edit } from 'lucide-react';
import { RichTextToolbar } from './rich-text-toolbar';
import { Editor } from '@tiptap/react';

interface AppHeaderProps {
  title: string;
  isDraft: boolean;
  onNewNote: () => void;
  onToggleSearch: () => void;
  onOpenSettings: () => void;
  editor?: Editor | null;
}

export function AppHeader({ 
  title, 
  isDraft, 
  onNewNote, 
  onToggleSearch, 
  onOpenSettings,
  editor 
}: AppHeaderProps) {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <header className="safe-top bg-cream-100 border-b border-sage-200" data-tauri-drag-region>
      {/* Single row layout like macOS Notes */}
      <div className="flex items-center justify-between px-4 py-1 pt-4">
        {/* Left - Title */}
        <div className="flex items-center min-w-0 flex-1">
          <h1 className="text-base font-medium text-sage-600 truncate">
            {title}
          </h1>
          {isDraft && (
            <span className="ml-2 text-xs text-coral-400 font-medium">Draft</span>
          )}
        </div>

        {/* Center - New note button + Rich text toolbar cluster */}
        <div className="flex items-center space-x-1 mx-4" data-tauri-drag-region="false">
          <button
            onClick={onNewNote}
            className="p-1 hover:bg-sage-100 rounded transition-colors"
            aria-label="New note"
          >
            <Edit size={18} className="text-sage-600" />
          </button>
          
          <div className="w-px h-4 bg-sage-200 mx-2"></div>
          
          <RichTextToolbar editor={editor} />
        </div>

        {/* Right - Actions */}
        <div className="flex items-center space-x-2" data-tauri-drag-region="false">
          <div className="hidden md:block text-sm text-sage-500">
            {formatTime(currentTime)}
          </div>
          
          <button
            onClick={onToggleSearch}
            className="p-1 hover:bg-sage-100 rounded transition-colors"
            aria-label="Search notes"
          >
            <Search size={18} className="text-sage-600" />
          </button>

          <button
            onClick={onOpenSettings}
            className="p-1 hover:bg-sage-100 rounded transition-colors"
            aria-label="Settings"
          >
            <Settings size={18} className="text-sage-600" />
          </button>
        </div>
      </div>
    </header>
  );
}