
import React, { useState, useMemo } from 'react';
import { Task, Checkin } from '../types';
import { PlusIcon } from './icons';

// Avatar component defined within Dashboard file for cohesion
const Avatar: React.FC<{ score: number | null }> = ({ score }) => {
  const getAvatarStyle = (s: number | null) => {
    if (s === null) {
      const hue = 270; // Default purple
      return {
        auraColor: `hsla(${hue}, 50%, 50%, 0.6)`,
        bodyColor: `hsl(${hue}, 50%, 60%)`,
      };
    }
    // 1-20 maps to blue (cool/low) -> yellow (warm/high)
    const hue = 240 - ((s - 1) / 19) * (240 - 60); 
    return {
      auraColor: `hsla(${hue}, 80%, 60%, 0.6)`,
      bodyColor: `hsl(${hue}, 80%, 60%)`,
    };
  };

  const getMouthPath = (s: number | null) => {
    // Neutral expression
    if (s === null || (s >= 8 && s <= 13)) {
      return "M 43 48 L 57 48";
    }
    // Happy expression
    if (s > 13) {
      return "M 43 46 Q 50 54 57 46";
    }
    // Sad expression
    return "M 43 50 Q 50 42 57 50";
  };

  const { auraColor, bodyColor } = getAvatarStyle(score);
  const mouthPath = getMouthPath(score);

  return (
    <div className="relative w-32 h-32 mx-auto mb-4">
      {/* This div creates the aura glow and pulses it */}
      <div 
        className="absolute inset-0 rounded-full animate-pulse-slow"
        style={{
          boxShadow: `0 0 30px 8px ${auraColor}`,
          transition: 'box-shadow 1s ease-in-out'
        }}
      />
      {/* The SVG is layered on top of the aura */}
      <svg viewBox="0 0 100 100" className="w-full h-full relative" aria-label="User's avatar reflecting current mood">
        <g>
          {/* Head */}
          <circle cx="50" cy="38" r="22" fill="#2d3748" />
          {/* Body/Shoulders - positioned to connect with the head */}
          <path 
            d="M 20 100 V 70 C 20 50, 80 50, 80 70 V 100 Z"
            style={{ fill: bodyColor, transition: 'fill 1s ease-in-out' }}
          />
          {/* Face details */}
          <circle cx="42" cy="38" r="2" fill="white" />
          <circle cx="58" cy="38" r="2" fill="white" />
          <path 
            d={mouthPath} 
            stroke="white" 
            strokeWidth="1.5" 
            fill="none" 
            strokeLinecap="round"
            style={{ transition: 'd 0.5s ease-in-out' }}
          />
        </g>
      </svg>
    </div>
  );
};


// Habit Tracker component
const HabitTracker: React.FC<{
    tasks: Task[];
    progress: number;
    onToggleTask: (id: string) => void;
    onAddTask: (text: string) => void;
}> = ({ tasks, progress, onToggleTask, onAddTask }) => {
    const [newTaskText, setNewTaskText] = useState('');

    const handleAddTask = (e: React.FormEvent) => {
        e.preventDefault();
        if (newTaskText.trim()) {
            onAddTask(newTaskText.trim());
            setNewTaskText('');
        }
    };
    
    return (
        <div className="w-full bg-gray-800/50 rounded-xl p-4 mt-6">
            <h3 className="text-xl font-semibold mb-3 text-purple-300">Daily Quest Log</h3>
            <div className="w-full bg-gray-700 rounded-full h-4 mb-4 overflow-hidden">
                <div 
                    className="bg-gradient-to-r from-green-400 to-blue-500 h-4 rounded-full transition-all duration-500"
                    style={{ width: `${progress}%` }}
                ></div>
            </div>
            <div className="space-y-3 max-h-48 overflow-y-auto pr-2">
                {tasks.map(task => (
                    <div 
                        key={task.id} 
                        onClick={() => onToggleTask(task.id)}
                        className="flex items-center bg-gray-700 p-3 rounded-lg cursor-pointer transition-colors hover:bg-gray-600"
                    >
                        <div className={`w-6 h-6 rounded-md border-2 ${task.completed ? 'bg-green-500 border-green-400' : 'border-gray-400'} flex items-center justify-center mr-3 transition-all`}>
                           {task.completed && <span className="text-white font-bold">✓</span>}
                        </div>
                        <span className={`flex-grow ${task.completed ? 'line-through text-gray-500' : 'text-gray-200'}`}>{task.text}</span>
                    </div>
                ))}
            </div>
            <form onSubmit={handleAddTask} className="flex mt-4 gap-2">
                <input
                    type="text"
                    value={newTaskText}
                    onChange={(e) => setNewTaskText(e.target.value)}
                    placeholder="Add a new quest..."
                    className="flex-grow bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-purple-500 outline-none"
                />
                <button type="submit" className="bg-purple-600 text-white p-2 rounded-lg hover:bg-purple-700 transition-transform transform hover:scale-105">
                    <PlusIcon className="w-5 h-5" />
                </button>
            </form>
        </div>
    );
};


// Main Dashboard Component
interface DashboardProps {
  name: string | null;
  tasks: Task[];
  checkins: Checkin[];
  progress: number;
  lastCheckinDate: string | null;
  onCheckin: (score: number) => void;
  onToggleTask: (id: string) => void;
  onAddTask: (text: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ name, tasks, checkins, progress, lastCheckinDate, onCheckin, onToggleTask, onAddTask }) => {
  const [showCheckin, setShowCheckin] = useState(false);
  const [checkinScore, setCheckinScore] = useState(10);
  const today = new Date().toISOString().split('T')[0];
  const hasCheckedInToday = lastCheckinDate === today;

  const latestScore = useMemo(() => {
    if (checkins.length === 0) return null;
    return [...checkins].sort((a, b) => b.date.localeCompare(a.date))[0].score;
  }, [checkins]);
  
  const handleCheckin = () => {
    onCheckin(checkinScore);
    setShowCheckin(false);
  };
  
  return (
    <div className="p-4 pt-8 pb-20 max-w-lg mx-auto">
      <header className="text-center mb-6">
        <h1 className="text-3xl font-bold text-gray-100">Welcome, {name}!</h1>
        <p className="text-purple-300">Your adventure continues.</p>
      </header>
      
      <Avatar score={latestScore} />

      {!hasCheckedInToday && !showCheckin && (
        <div className="flex justify-center mt-4">
            <button 
                onClick={() => setShowCheckin(true)}
                className="bg-gradient-to-r from-purple-500 to-indigo-500 text-white font-bold py-3 px-6 rounded-full shadow-lg transition-transform transform hover:scale-105"
            >
                Daily Check-in
            </button>
        </div>
      )}

      {showCheckin && (
        <div className="bg-gray-800 rounded-xl p-4 mt-6 animate-fade-in-up">
            <h3 className="text-xl font-semibold text-center mb-3">How are you feeling?</h3>
            <p className="text-center text-5xl font-bold text-purple-400 mb-4">{checkinScore}</p>
            <input 
                type="range"
                min="1"
                max="20"
                value={checkinScore}
                onChange={(e) => setCheckinScore(Number(e.target.value))}
                className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
            />
            <div className="flex justify-between text-xs text-gray-400 px-1 mt-1">
                <span>Low</span>
                <span>High</span>
            </div>
            <button onClick={handleCheckin} className="w-full mt-4 bg-purple-600 hover:bg-purple-700 text-white font-semibold py-2 rounded-lg transition">
                Log my mood
            </button>
        </div>
      )}
      
      <HabitTracker tasks={tasks} progress={progress} onToggleTask={onToggleTask} onAddTask={onAddTask} />

    </div>
  );
};
