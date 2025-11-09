
import React, { useState, useMemo } from 'react';
import { JournalEntry } from '../types';

interface JournalProps {
  entries: JournalEntry[];
  latestCheckinScore: number | null;
  onAddEntry: (text: string) => void;
}

export const Journal: React.FC<JournalProps> = ({ entries, latestCheckinScore, onAddEntry }) => {
  const [newEntry, setNewEntry] = useState('');
  const today = new Date().toISOString().split('T')[0];
  const hasEntryToday = useMemo(() => entries.some(entry => entry.date === today), [entries, today]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newEntry.trim()) {
      onAddEntry(newEntry.trim());
      setNewEntry('');
    }
  };

  const sortedEntries = useMemo(() => [...entries].sort((a, b) => b.date.localeCompare(a.date)), [entries]);
  
  const getScoreColor = (score: number) => {
      const hue = 240 - ((score - 1) / 19) * (240 - 60);
      return `hsl(${hue}, 80%, 60%)`;
  };

  return (
    <div className="p-4 pb-20 max-w-lg mx-auto">
      <header className="text-center mb-6">
        <h2 className="text-3xl font-bold text-purple-300">My Journal</h2>
        <p className="text-gray-400">Reflect on your journey.</p>
      </header>

      {!hasEntryToday && (
        <form onSubmit={handleSubmit} className="mb-8">
          <h3 className="text-lg font-semibold mb-2">Today's Thoughts</h3>
          <textarea
            value={newEntry}
            onChange={(e) => setNewEntry(e.target.value)}
            placeholder="How was your day?"
            className="w-full h-32 p-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-purple-500 outline-none"
            required
          />
          <button
            type="submit"
            className="w-full mt-2 py-2 px-4 bg-purple-600 hover:bg-purple-700 rounded-lg text-white font-semibold transition-transform transform hover:scale-105"
          >
            Save Entry
          </button>
        </form>
      )}

      <div className="space-y-4">
        <h3 className="text-xl font-semibold border-b border-gray-700 pb-2">Past Entries</h3>
        {sortedEntries.length > 0 ? (
          sortedEntries.map((entry) => (
            <div key={entry.date} className="bg-gray-800 rounded-lg p-4">
              <div className="flex justify-between items-center mb-2">
                <p className="font-semibold text-gray-300">{new Date(entry.date + 'T00:00:00').toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-400">Mood:</span>
                    <div className="w-4 h-4 rounded-full" style={{backgroundColor: getScoreColor(entry.score)}}></div>
                </div>
              </div>
              <p className="text-gray-400 whitespace-pre-wrap">{entry.text}</p>
            </div>
          ))
        ) : (
          <p className="text-center text-gray-500 mt-8">Your journal is empty. Write your first entry today!</p>
        )}
      </div>
    </div>
  );
};
