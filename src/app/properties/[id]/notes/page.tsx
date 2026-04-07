'use client';

import React, { useState } from 'react';
import { useParams } from 'next/navigation';
import { Plus, FileText, Trash2 } from 'lucide-react';

import { usePropertyNotes, useCreateNote, useUpdateNote } from '@/lib/queries/useNotes';
import { useProperty } from '@/lib/queries/useProperties';
import { ROOM_LABELS, ROOM_TYPES } from '@/lib/utils';

export default function NotesPage() {
  const { id } = useParams<{ id: string }>();
  const { data: property } = useProperty(id);
  const { data: notes = [], isLoading } = usePropertyNotes(id);
  const createNote = useCreateNote();
  const updateNote = useUpdateNote();
  const [showEditor, setShowEditor] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [roomType, setRoomType] = useState('');
  const [priority, setPriority] = useState<'normal' | 'high'>('normal');

  const handleCreate = async () => {
    if (!noteText.trim()) return;
    await createNote.mutateAsync({
      note_type: 'property',
      property_id: id,
      room_type: roomType || undefined,
      note_text: noteText.trim(),
      priority,
      created_by: 'pwa_user',
    });
    setNoteText('');
    setRoomType('');
    setPriority('normal');
    setShowEditor(false);
  };

  const handleArchive = (noteId: string) => {
    updateNote.mutate({ noteId, updates: { active: false } });
  };

  const activeNotes = notes.filter((n) => n.active);

  return (
    <div className="p-4 md:p-6 space-y-4 max-w-2xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Field Notes</h1>
          {property && <p className="text-sm text-slate-500 mt-0.5">{property.name}</p>}
        </div>
        <button onClick={() => setShowEditor(true)} className="btn-primary flex items-center gap-2 text-sm">
          <Plus className="h-4 w-4" />
          Add Note
        </button>
      </div>

      {/* Editor */}
      {showEditor && (
        <div className="card p-4 space-y-3">
          <textarea
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            placeholder="e.g. Kitchen photographs best from NE corner — avoid direct flash on granite countertop"
            className="w-full rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            rows={4}
          />
          <div className="grid grid-cols-2 gap-2">
            <select
              value={roomType}
              onChange={(e) => setRoomType(e.target.value)}
              className="rounded-lg border border-border px-3 py-2 text-sm focus:outline-none"
            >
              <option value="">All rooms</option>
              {ROOM_TYPES.map((rt) => (
                <option key={rt} value={rt}>{ROOM_LABELS[rt] ?? rt}</option>
              ))}
            </select>
            <div className="flex gap-2">
              {(['normal', 'high'] as const).map((p) => (
                <button
                  key={p}
                  onClick={() => setPriority(p)}
                  className={`flex-1 rounded-lg border text-sm py-2 font-medium capitalize transition-colors ${
                    priority === p
                      ? 'bg-blue-600 border-blue-600 text-white'
                      : 'border-border text-slate-600'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setShowEditor(false)} className="btn-secondary flex-1 text-sm">
              Cancel
            </button>
            <button
              onClick={handleCreate}
              disabled={!noteText.trim() || createNote.isPending}
              className="btn-primary flex-1 text-sm"
            >
              {createNote.isPending ? 'Saving...' : 'Save Note'}
            </button>
          </div>
        </div>
      )}

      {/* Notes list */}
      {isLoading ? (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => <div key={i} className="card p-4 animate-pulse h-16" />)}
        </div>
      ) : activeNotes.length === 0 ? (
        <div className="card p-8 text-center">
          <FileText className="h-10 w-10 text-slate-200 mx-auto mb-3" />
          <p className="text-slate-500 text-sm">No field notes yet.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {activeNotes.map((note) => (
            <div key={note.id} className="card p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1">
                  <p className="text-sm text-slate-900">{note.note_text}</p>
                  <div className="flex items-center gap-2 mt-1.5">
                    {note.room_type && (
                      <span className="text-xs text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
                        {ROOM_LABELS[note.room_type] ?? note.room_type}
                      </span>
                    )}
                    {note.priority === 'high' && <span className="badge-yellow">High priority</span>}
                    {note.auto_generated && <span className="badge-green">AI</span>}
                  </div>
                </div>
                <button
                  onClick={() => handleArchive(note.id)}
                  className="text-slate-300 hover:text-red-400 transition-colors p-1"
                  aria-label="Archive note"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
