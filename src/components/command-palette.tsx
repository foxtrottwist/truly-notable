'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Search, Plus, Settings, Download, Upload, Palette } from 'lucide-react';

interface Command {
  id: string;
  title: string;
  description?: string;
  icon: React.ReactNode;
  action: () => void;
  keywords?: string[];
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onNewNote: () => void;
  onOpenSettings: () => void;
}

export function CommandPalette({ 
  isOpen, 
  onClose, 
  onNewNote, 
  onOpenSettings 
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const commands: Command[] = [
    {
      id: 'new-note',
      title: 'New Note',
      description: 'Create a new note',
      icon: <Plus size={18} />,
      action: onNewNote,
      keywords: ['new', 'create', 'note', 'document']
    },
    {
      id: 'settings',
      title: 'Settings',
      description: 'Open app settings',
      icon: <Settings size={18} />,
      action: onOpenSettings,
      keywords: ['settings', 'preferences', 'config', 'options']
    },
    {
      id: 'export',
      title: 'Export Note',
      description: 'Export current note',
      icon: <Download size={18} />,
      action: () => console.log('Export not implemented'),
      keywords: ['export', 'download', 'save', 'file']
    },
    {
      id: 'import',
      title: 'Import Note',
      description: 'Import a note file',
      icon: <Upload size={18} />,
      action: () => console.log('Import not implemented'),
      keywords: ['import', 'upload', 'load', 'file']
    },
    {
      id: 'toggle-theme',
      title: 'Toggle Theme',
      description: 'Switch between light and dark mode',
      icon: <Palette size={18} />,
      action: () => console.log('Theme toggle not implemented'),
      keywords: ['theme', 'dark', 'light', 'mode', 'appearance']
    }
  ];

  // Filter commands based on query
  const filteredCommands = query.trim()
    ? commands.filter(command => {
        const searchText = query.toLowerCase();
        return (
          command.title.toLowerCase().includes(searchText) ||
          command.description?.toLowerCase().includes(searchText) ||
          command.keywords?.some(keyword => keyword.includes(searchText))
        );
      })
    : commands;

  // Reset selection when filtered commands change
  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          setSelectedIndex(prev => 
            Math.min(prev + 1, filteredCommands.length - 1)
          );
          break;
        case 'ArrowUp':
          e.preventDefault();
          setSelectedIndex(prev => Math.max(prev - 1, 0));
          break;
        case 'Enter':
          e.preventDefault();
          if (filteredCommands[selectedIndex]) {
            filteredCommands[selectedIndex].action();
            onClose();
          }
          break;
        case 'Escape':
          e.preventDefault();
          onClose();
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filteredCommands, selectedIndex, onClose]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  // Scroll selected item into view
  useEffect(() => {
    if (listRef.current) {
      const selectedElement = listRef.current.children[selectedIndex] as HTMLElement;
      if (selectedElement) {
        selectedElement.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [selectedIndex]);

  const handleCommandClick = useCallback((command: Command) => {
    command.action();
    onClose();
  }, [onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 palette-backdrop flex items-start justify-center pt-32 z-50">
      <div className="bg-white rounded-notebook notebook-shadow w-full max-w-2xl mx-4 max-h-96 overflow-hidden">
        {/* Search Input */}
        <div className="flex items-center px-4 py-3 border-b border-sage-100">
          <Search className="text-sage-400 mr-3" size={20} />
          <input
            ref={inputRef}
            type="text"
            placeholder="Type a command or search..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 text-lg bg-transparent outline-none text-sage-700 placeholder:text-sage-400"
          />
        </div>

        {/* Commands List */}
        <div
          ref={listRef}
          className="max-h-80 overflow-y-auto"
        >
          {filteredCommands.length > 0 ? (
            filteredCommands.map((command, index) => (
              <button
                key={command.id}
                onClick={() => handleCommandClick(command)}
                className={`w-full flex items-center px-4 py-3 text-left hover:bg-sage-50 transition-colors ${
                  index === selectedIndex ? 'bg-sage-100' : ''
                }`}
              >
                <div className="flex items-center justify-center w-8 h-8 rounded-button bg-sage-100 text-sage-600 mr-3 flex-shrink-0">
                  {command.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sage-700 truncate">
                    {command.title}
                  </div>
                  {command.description && (
                    <div className="text-sm text-sage-500 truncate">
                      {command.description}
                    </div>
                  )}
                </div>
              </button>
            ))
          ) : (
            <div className="px-4 py-8 text-center text-sage-500">
              <Search size={32} className="mx-auto mb-3 opacity-50" />
              <p>No commands found for &ldquo;{query}&rdquo;</p>
              <p className="text-sm mt-1">Try a different search term</p>
            </div>
          )}
        </div>

        {/* Footer hint */}
        <div className="px-4 py-2 border-t border-sage-100 bg-cream-50 text-xs text-sage-500 flex items-center justify-between">
          <span>Use ↑↓ to navigate, Enter to select, Esc to close</span>
          <span>Cmd+K</span>
        </div>
      </div>
    </div>
  );
}