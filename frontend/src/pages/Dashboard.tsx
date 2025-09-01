import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import styles from './Dashboard.module.css';

interface Note {
  id: number;
  content: string;
}

const Dashboard = () => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [newNote, setNewNote] = useState('');
  const [editNoteId, setEditNoteId] = useState<number | null>(null);
  const [editNoteContent, setEditNoteContent] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const userId = localStorage.getItem('userId') || sessionStorage.getItem('userId') || '';

  const fetchNotes = useCallback(async () => {
    if (!userId) return;
    try {
      const response = await axios.get('http://localhost:5000/api/notes', {
        headers: { userid: userId },
      });
      setNotes(response.data);
    } catch {
      setError('Failed to fetch notes');
    }
  }, [userId]);

  useEffect(() => {
    if (!userId) {
      navigate('/login');
      return;
    }
    fetchNotes();
  }, [fetchNotes, navigate, userId]);

  const createNote = async () => {
    if (!newNote.trim()) return;
    try {
      const response = await axios.post(
        'http://localhost:5000/api/notes',
        { content: newNote },
        { headers: { userid: userId } }
      );
      setNotes(prev => [...prev, response.data]);
      setNewNote('');
      setError('');
    } catch {
      setError('Failed to create note');
    }
  };

  const deleteNote = async (id: number) => {
    try {
      await axios.delete(`http://localhost:5000/api/notes/${id}`, {
        headers: { userid: userId },
      });
      setNotes(prev => prev.filter(note => note.id !== id));
      setError('');
    } catch {
      setError('Failed to delete note');
    }
  };

  const startEdit = (note: Note) => {
    setEditNoteId(note.id);
    setEditNoteContent(note.content);
  };

  const cancelEdit = () => {
    setEditNoteId(null);
    setEditNoteContent('');
  };

  const saveEdit = async (id: number) => {
    if (!editNoteContent.trim()) {
      setError('Note content cannot be empty');
      return;
    }
    try {
      const response = await axios.put(
        `http://localhost:5000/api/notes/${id}`,
        { content: editNoteContent },
        { headers: { userid: userId } }
      );
      setNotes(prev =>
        prev.map(note => (note.id === id ? { ...note, content: response.data.content } : note))
      );
      cancelEdit();
      setError('');
    } catch {
      setError('Failed to update note');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('userId');
    sessionStorage.removeItem('userId');
    navigate('/login');
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2>Welcome to Your Dashboard</h2>
        <button className={styles.logoutButton} onClick={handleLogout}>
          Logout
        </button>
      </div>

      <div className={styles.noteInputContainer}>
        <input
          type="text"
          placeholder="New note content"
          value={newNote}
          onChange={e => setNewNote(e.target.value)}
          className={styles.input}
        />
        <button className={styles.button} onClick={createNote}>
          Create Note
        </button>
      </div>

      {error && <p className={styles.error}>{error}</p>}

      <ul className={styles.noteList}>
        {notes.map(note => (
          <li key={note.id} className={styles.noteItem}>
            {editNoteId === note.id ? (
              <>
                <input
                  type="text"
                  value={editNoteContent}
                  onChange={e => setEditNoteContent(e.target.value)}
                  className={styles.input}
                  style={{ marginRight: 8, flex: 1 }}
                />
                <button
                  className={styles.button}
                  onClick={() => saveEdit(note.id)}
                  style={{ marginRight: 8, flexShrink: 0 }}
                >
                  Save
                </button>
                <button
                  className={styles.deleteButton}
                  onClick={cancelEdit}
                  style={{ flexShrink: 0 }}
                >
                  Cancel
                </button>
              </>
            ) : (
              <>
                <span style={{ flex: 1 }}>{note.content}</span>
                <button
                  className={styles.button}
                  onClick={() => startEdit(note)}
                  style={{ marginRight: 8, flexShrink: 0 }}
                >
                  Edit
                </button>
                <button
                  className={styles.deleteButton}
                  onClick={() => deleteNote(note.id)}
                  style={{ flexShrink: 0 }}
                >
                  Delete
                </button>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Dashboard;
