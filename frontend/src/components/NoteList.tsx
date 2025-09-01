import React from 'react';

interface Note {
  id: number;
  content: string;
}

interface NoteListProps {
  notes: Note[];
  onDeleteNote: (id: number) => void;
}

const NoteList: React.FC<NoteListProps> = ({ notes, onDeleteNote }) => {
  return (
    <ul>
      {notes.map((note) => (
        <li key={note.id}>
          {note.content}
          <button onClick={() => onDeleteNote(note.id)}>Delete</button>
        </li>
      ))}
    </ul>
  );
};

export default NoteList;
