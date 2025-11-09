
import React from 'react';
import { HomeIcon, ChatIcon, JournalIcon, HistoryIcon } from './icons';

interface BottomNavProps {
  activeView: string;
  setView: (view: string) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeView, setView }) => {
  const navItems = [
    { name: 'dashboard', icon: HomeIcon, label: 'Home' },
    { name: 'chat', icon: ChatIcon, label: 'Chat' },
    { name: 'journal', icon: JournalIcon, label: 'Journal' },
    { name: 'history', icon: HistoryIcon, label: 'History' },
  ];

  return (
    <footer className="fixed bottom-0 left-0 right-0 bg-gray-800 border-t border-purple-500/30 shadow-lg z-50">
      <nav className="flex justify-around items-center h-16 max-w-lg mx-auto">
        {navItems.map(item => {
          const isActive = activeView === item.name;
          return (
            <button
              key={item.name}
              onClick={() => setView(item.name)}
              className={`flex flex-col items-center justify-center w-full transition-colors duration-300 ${isActive ? 'text-purple-400' : 'text-gray-400 hover:text-purple-300'}`}
            >
              <item.icon className="h-6 w-6 mb-1" />
              <span className="text-xs font-medium">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </footer>
  );
};
