import { Extension } from '@tiptap/core';

export interface VimOptions {
  onModeChange?: (mode: 'insert' | 'normal' | 'visual') => void;
  locked?: boolean; // If true, stays in insert mode
}

export const VimExtension = Extension.create<VimOptions>({
  name: 'vim',

  addOptions() {
    return {
      locked: true, // Start locked to insert mode as per spec
      onModeChange: () => {},
    }
  },

  addStorage() {
    return {
      mode: 'insert' as 'insert' | 'normal' | 'visual',
    }
  },

  onCreate() {
    // Initialize mode
    this.options.onModeChange?.(this.storage.mode);
  },

  onUpdate() {
    // Ensure we stay in insert mode when locked
    if (this.options.locked && this.storage.mode !== 'insert') {
      this.storage.mode = 'insert';
      this.options.onModeChange?.(this.storage.mode);
    }
  },
});