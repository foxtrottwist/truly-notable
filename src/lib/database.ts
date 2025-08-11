'use client';

import Database from '@tauri-apps/plugin-sql';

export interface Draft {
  id: string;
  content: string;
  title: string;
  created_at: string;
  updated_at: string;
}

export interface Note {
  id: string;
  content: string;
  title: string;
  metadata: string; // JSON string
  created_at: string;
  updated_at: string;
}

export interface Setting {
  key: string;
  value: string;
}

class DatabaseManager {
  private db: Database | null = null;

  async initialize(): Promise<void> {
    if (this.db) return;

    try {
      // Check if we're in a Tauri environment
      if (typeof window !== 'undefined' && window.__TAURI__) {
        this.db = await Database.load('sqlite:truly_notable.db');
        await this.createTables();
        console.log('Database initialized successfully');
      } else {
        console.warn('Database not available in non-Tauri environment');
        // For development/testing, we'll use memory storage
        this.db = null;
      }
    } catch (error) {
      console.error('Failed to initialize database:', error);
      // Don't throw error in development mode
      if (typeof window !== 'undefined' && window.__TAURI__) {
        throw error;
      }
    }
  }

  private async createTables(): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    // Create drafts table
    await this.db.execute(`
      CREATE TABLE IF NOT EXISTS drafts (
        id TEXT PRIMARY KEY,
        content TEXT NOT NULL DEFAULT '',
        title TEXT NOT NULL DEFAULT 'Untitled Note',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create notes table
    await this.db.execute(`
      CREATE TABLE IF NOT EXISTS notes (
        id TEXT PRIMARY KEY,
        content TEXT NOT NULL DEFAULT '',
        title TEXT NOT NULL DEFAULT 'Untitled Note',
        metadata TEXT DEFAULT '{}',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create settings table
    await this.db.execute(`
      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      )
    `);

    // Create FTS5 virtual table for full-text search
    await this.db.execute(`
      CREATE VIRTUAL TABLE IF NOT EXISTS notes_search USING fts5(
        id UNINDEXED,
        title,
        content,
        content_detail=notes,
        content_rowid=rowid
      )
    `);

    // Create trigger to keep FTS5 table in sync
    await this.db.execute(`
      CREATE TRIGGER IF NOT EXISTS notes_search_insert AFTER INSERT ON notes
      BEGIN
        INSERT INTO notes_search(id, title, content) VALUES (new.id, new.title, new.content);
      END
    `);

    await this.db.execute(`
      CREATE TRIGGER IF NOT EXISTS notes_search_update AFTER UPDATE ON notes
      BEGIN
        UPDATE notes_search SET title = new.title, content = new.content WHERE id = old.id;
      END
    `);

    await this.db.execute(`
      CREATE TRIGGER IF NOT EXISTS notes_search_delete AFTER DELETE ON notes
      BEGIN
        DELETE FROM notes_search WHERE id = old.id;
      END
    `);

    // Create indexes for better performance
    await this.db.execute('CREATE INDEX IF NOT EXISTS idx_drafts_updated_at ON drafts(updated_at DESC)');
    await this.db.execute('CREATE INDEX IF NOT EXISTS idx_notes_updated_at ON notes(updated_at DESC)');
  }

  // Draft operations
  async saveDraft(draft: Partial<Draft> & { id: string }): Promise<void> {
    if (!this.db) {
      console.warn('Database not available, draft not saved');
      return;
    }

    try {
      await this.db.execute(
        `INSERT OR REPLACE INTO drafts (id, content, title, updated_at)
         VALUES (?, ?, ?, CURRENT_TIMESTAMP)`,
        [draft.id, draft.content || '', draft.title || 'Untitled Note']
      );
    } catch (error) {
      console.error('Failed to save draft:', error);
    }
  }

  async getDraft(id: string): Promise<Draft | null> {
    if (!this.db) throw new Error('Database not initialized');

    const result = await this.db.select<Draft[]>(
      'SELECT * FROM drafts WHERE id = ? LIMIT 1',
      [id]
    );

    return result.length > 0 ? result[0] : null;
  }

  async getAllDrafts(): Promise<Draft[]> {
    if (!this.db) throw new Error('Database not initialized');

    return await this.db.select<Draft[]>(
      'SELECT * FROM drafts ORDER BY updated_at DESC'
    );
  }

  async deleteDraft(id: string): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.execute('DELETE FROM drafts WHERE id = ?', [id]);
  }

  // Note operations
  async saveNote(note: Partial<Note> & { id: string }): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.execute(
      `INSERT OR REPLACE INTO notes (id, content, title, metadata, updated_at)
       VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)`,
      [
        note.id,
        note.content || '',
        note.title || 'Untitled Note',
        note.metadata || '{}'
      ]
    );
  }

  async getNote(id: string): Promise<Note | null> {
    if (!this.db) throw new Error('Database not initialized');

    const result = await this.db.select<Note[]>(
      'SELECT * FROM notes WHERE id = ? LIMIT 1',
      [id]
    );

    return result.length > 0 ? result[0] : null;
  }

  async getAllNotes(): Promise<Note[]> {
    if (!this.db) throw new Error('Database not initialized');

    return await this.db.select<Note[]>(
      'SELECT * FROM notes ORDER BY updated_at DESC'
    );
  }

  async searchNotes(query: string): Promise<Note[]> {
    if (!this.db) throw new Error('Database not initialized');

    const result = await this.db.select<Note[]>(
      `SELECT n.* FROM notes n
       JOIN notes_search s ON n.id = s.id
       WHERE notes_search MATCH ?
       ORDER BY rank`,
      [query]
    );

    return result;
  }

  // Settings operations
  async getSetting(key: string): Promise<string | null> {
    if (!this.db) throw new Error('Database not initialized');

    const result = await this.db.select<Setting[]>(
      'SELECT value FROM settings WHERE key = ? LIMIT 1',
      [key]
    );

    return result.length > 0 ? result[0].value : null;
  }

  async setSetting(key: string, value: string): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.execute(
      'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)',
      [key, value]
    );
  }

  // Promote draft to note
  async promoteToNote(draftId: string): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    const draft = await this.getDraft(draftId);
    if (!draft) throw new Error('Draft not found');

    // Create note from draft
    await this.saveNote({
      id: draft.id,
      content: draft.content,
      title: draft.title,
      metadata: JSON.stringify({ promotedAt: new Date().toISOString() })
    });

    // Delete the draft
    await this.deleteDraft(draftId);
  }
}

export const db = new DatabaseManager();