'use client';

import React from 'react';
import { Bold, Italic, Strikethrough, List, ListOrdered, Quote } from 'lucide-react';
import { Editor } from '@tiptap/react';

interface RichTextToolbarProps {
  editor: Editor | null;
}

export function RichTextToolbar({ editor }: RichTextToolbarProps) {
  if (!editor) return null;

  return (
    <div className="flex items-center space-x-1" data-tauri-drag-region="false">
      <button
        onClick={() => editor.commands.toggleBold()}
        className={`p-1 rounded text-sage-600 hover:bg-sage-100 transition-colors ${
          editor.isActive('bold') ? 'bg-sage-100' : ''
        }`}
        aria-label="Bold"
      >
        <Bold size={14} />
      </button>
      
      <button
        onClick={() => editor.commands.toggleItalic()}
        className={`p-1 rounded text-sage-600 hover:bg-sage-100 transition-colors ${
          editor.isActive('italic') ? 'bg-sage-100' : ''
        }`}
        aria-label="Italic"
      >
        <Italic size={14} />
      </button>
      
      <button
        onClick={() => editor.commands.toggleStrike?.()}
        className={`p-1 rounded text-sage-600 hover:bg-sage-100 transition-colors ${
          editor.isActive('strike') ? 'bg-sage-100' : ''
        }`}
        aria-label="Strikethrough"
      >
        <Strikethrough size={14} />
      </button>

      <div className="w-px h-4 bg-sage-200 mx-1"></div>
      
      <button
        onClick={() => editor.commands.toggleBulletList()}
        className={`p-1 rounded text-sage-600 hover:bg-sage-100 transition-colors ${
          editor.isActive('bulletList') ? 'bg-sage-100' : ''
        }`}
        aria-label="Bullet List"
      >
        <List size={14} />
      </button>
      
      <button
        onClick={() => editor.commands.toggleOrderedList()}
        className={`p-1 rounded text-sage-600 hover:bg-sage-100 transition-colors ${
          editor.isActive('orderedList') ? 'bg-sage-100' : ''
        }`}
        aria-label="Ordered List"
      >
        <ListOrdered size={14} />
      </button>
      
      <button
        onClick={() => editor.commands.toggleBlockquote()}
        className={`p-1 rounded text-sage-600 hover:bg-sage-100 transition-colors ${
          editor.isActive('blockquote') ? 'bg-sage-100' : ''
        }`}
        aria-label="Quote"
      >
        <Quote size={14} />
      </button>
    </div>
  );
}