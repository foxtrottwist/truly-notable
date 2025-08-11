'use client';

import { useState, useEffect, useRef } from 'react';
import { Editor } from '@tiptap/react';
import { AppHeader } from '@/components/app-header';
import { RichTextEditor, EditorRef } from '@/components/rich-text-editor';
import { StatusBar } from '@/components/status-bar';
import { CommandPalette } from '@/components/command-palette';

export default function Home() {
  const [content, setContent] = useState('');
  const [title, setTitle] = useState('');
  const [wordCount, setWordCount] = useState(0);
  const [characterCount, setCharacterCount] = useState(0);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const [vimMode] = useState<'insert' | 'normal' | 'visual'>('insert');
  const [editor, setEditor] = useState<Editor | null>(null);
  const [hasGeneratedTitle, setHasGeneratedTitle] = useState(false);
  
  const editorRef = useRef<EditorRef>(null);

  // Initialize app
  useEffect(() => {
    console.log('Truly Notable initialized');
    setIsLoading(false);
  }, []);

  // Generate title from content when there's sufficient text
  const generateTitle = (text: string): string => {
    if (!text.trim()) return '';
    
    // Clean up text - remove HTML and extra whitespace
    const cleanText = text
      .replace(/<[^>]*>/g, '') // Remove HTML tags
      .replace(/\s+/g, ' ') // Normalize whitespace
      .trim();
    
    if (cleanText.length < 20) {
      // Not enough content for a proper title, return truncated preview
      return cleanText.slice(0, 30) + (cleanText.length > 30 ? '...' : '');
    }
    
    // Extract first meaningful sentence or phrase
    const firstLine = cleanText.split('\n')[0];
    const firstSentence = firstLine.split(/[.!?]/)[0];
    
    // Use the shorter of first line or first sentence, but with reasonable limits
    const candidate = firstSentence.length > 0 && firstSentence.length < firstLine.length 
      ? firstSentence 
      : firstLine;
    
    // Limit title length
    return candidate.slice(0, 50) + (candidate.length > 50 ? '...' : '');
  };

  const getDisplayTitle = (): string => {
    if (title) return title;
    if (!content.trim()) return 'New Note';
    
    // Generate preview title from content
    return generateTitle(content);
  };

  const handleContentUpdate = (newContent: string) => {
    setContent(newContent);
    
    // Generate title only when we have sufficient content and haven't generated one yet
    if (!hasGeneratedTitle) {
      const cleanText = newContent.replace(/<[^>]*>/g, '').trim();
      if (cleanText.length >= 50) { // Require at least 50 characters for a proper title
        const generatedTitle = generateTitle(newContent);
        if (generatedTitle && generatedTitle !== cleanText.slice(0, 30)) {
          setTitle(generatedTitle);
          setHasGeneratedTitle(true);
        }
      }
    }

    // Simulate auto-save
    setLastSaved(new Date());
  };

  const handleNewNote = () => {
    setContent('');
    setTitle('');
    setWordCount(0);
    setCharacterCount(0);
    setLastSaved(null);
    setHasGeneratedTitle(false);
    
    // Focus editor
    setTimeout(() => editorRef.current?.focus(), 100);
  };

  const handleWordCountChange = (words: number, chars: number) => {
    setWordCount(words);
    setCharacterCount(chars);
  };

  const handleTogglePalette = () => {
    setIsPaletteOpen(!isPaletteOpen);
  };

  const handleClosePalette = () => {
    setIsPaletteOpen(false);
  };

  // Global keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd+K to open command palette
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsPaletteOpen(true);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-cream-100">
        <div className="text-sage-500">Loading Truly Notable...</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-cream-100">
      <AppHeader
        title={getDisplayTitle()}
        isDraft={true}
        onNewNote={handleNewNote}
        onToggleSearch={handleTogglePalette}
        onOpenSettings={() => console.log('Settings not implemented yet')}
        editor={editor}
      />

      <main className="flex-1 flex flex-col overflow-hidden bg-white">
        <RichTextEditor
          ref={editorRef}
          content={content}
          onUpdate={handleContentUpdate}
          onWordCountChange={handleWordCountChange}
          onEditorReady={setEditor}
          placeholder="Start writing..."
          autoFocus={true}
        />
      </main>

      <StatusBar
        wordCount={wordCount}
        characterCount={characterCount}
        vimMode={vimMode}
        isConnected={true}
        lastSaved={lastSaved}
      />

      <CommandPalette
        isOpen={isPaletteOpen}
        onClose={handleClosePalette}
        onNewNote={handleNewNote}
        onOpenSettings={() => console.log('Settings not implemented yet')}
      />
    </div>
  );
}