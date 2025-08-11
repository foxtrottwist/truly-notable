'use client';

import { useEditor, EditorContent, Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import { useEffect, useCallback, forwardRef, useImperativeHandle } from 'react';

interface RichTextEditorProps {
  content: string;
  onUpdate: (content: string) => void;
  onWordCountChange?: (wordCount: number, charCount: number) => void;
  onEditorReady?: (editor: Editor | null) => void;
  placeholder?: string;
  className?: string;
  autoFocus?: boolean;
}

export interface EditorRef {
  focus: () => void;
  getContent: () => string;
  setContent: (content: string) => void;
}

export const RichTextEditor = forwardRef<EditorRef, RichTextEditorProps>(
  function RichTextEditor({ 
    content, 
    onUpdate, 
    onWordCountChange,
    onEditorReady,
    placeholder = "Start writing...",
    className = "",
    autoFocus = false
  }, ref) {
    const editor = useEditor({
      extensions: [
        StarterKit.configure({
          heading: {
            levels: [1, 2, 3],
          },
          bulletList: {
            keepMarks: true,
            keepAttributes: false,
          },
          orderedList: {
            keepMarks: true,
            keepAttributes: false,
          },
        }),
        Placeholder.configure({
          placeholder,
          emptyEditorClass: 'is-editor-empty',
        }),
      ],
      content,
      immediatelyRender: false, // Fix for SSR
      editorProps: {
        attributes: {
          class: `editor-content prose prose-sage max-w-none focus:outline-none border-none ${className}`,
          spellcheck: 'true',
        },
      },
      onUpdate: ({ editor }) => {
        const newContent = editor.getHTML();
        onUpdate(newContent);

        // Count words and characters
        const text = editor.getText();
        const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
        const charCount = text.length;
        
        onWordCountChange?.(wordCount, charCount);
      },
      autofocus: autoFocus,
    });

    // Update content when prop changes (external updates)
    useEffect(() => {
      if (editor && editor.getHTML() !== content) {
        editor.commands.setContent(content);
      }
    }, [content, editor]);

    // Notify parent when editor is ready
    useEffect(() => {
      if (editor && onEditorReady) {
        onEditorReady(editor);
      }
    }, [editor, onEditorReady]);

    // Expose editor methods via ref
    useImperativeHandle(ref, () => ({
      focus: () => editor?.commands.focus(),
      getContent: () => editor?.getHTML() || '',
      setContent: (newContent: string) => {
        editor?.commands.setContent(newContent);
      },
    }), [editor]);

    const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
      // Handle markdown shortcuts
      if (e.key === ' ' && editor) {
        const { selection } = editor.state;
        const { $from } = selection;
        const text = $from.parent.textContent;
        
        // Check for heading shortcuts
        if (text === '#') {
          e.preventDefault();
          editor.commands.toggleHeading({ level: 1 });
          return;
        }
        if (text === '##') {
          e.preventDefault();
          editor.commands.toggleHeading({ level: 2 });
          return;
        }
        if (text === '###') {
          e.preventDefault();
          editor.commands.toggleHeading({ level: 3 });
          return;
        }
        
        // Check for list shortcuts
        if (text === '-' || text === '*') {
          e.preventDefault();
          editor.commands.toggleBulletList();
          return;
        }
        
        // Check for numbered list
        if (/^\d+\.$/.test(text)) {
          e.preventDefault();
          editor.commands.toggleOrderedList();
          return;
        }
      }

      // Command/Ctrl shortcuts
      if ((e.metaKey || e.ctrlKey)) {
        switch (e.key) {
          case 'b':
            e.preventDefault();
            editor?.commands.toggleBold();
            break;
          case 'i':
            e.preventDefault();
            editor?.commands.toggleItalic();
            break;
          case 'u':
            e.preventDefault();
            editor?.commands.toggleUnderline?.();
            break;
          case 'z':
            e.preventDefault();
            if (e.shiftKey) {
              editor?.commands.redo();
            } else {
              editor?.commands.undo();
            }
            break;
        }
      }
    }, [editor]);

    if (!editor) {
      return (
        <div className="flex-1 p-4 text-sage-400 animate-pulse">
          Loading editor...
        </div>
      );
    }

    return (
      <div 
        className="flex-1 relative"
        onKeyDown={handleKeyDown}
      >
        <EditorContent 
          editor={editor}
          className="h-full min-h-[400px] p-4 md:p-8 focus-within:outline-none border-none"
        />
      </div>
    );
  }
);