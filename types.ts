// Fix: Import React to use React types like React.FC and React.SVGProps.
import React from 'react';

export interface User {
  name: string;
  wellnessPoints: number;
  unlockedItems: string[]; // array of item ids
  equippedItems: {
    hat?: string;
    accessory?: string;
    aura?: string;
  };
}

export type Emotion = 'Happy' | 'Excited' | 'Calm' | 'Sad' | 'Anxious' | 'Angry';

export interface Task {
  id: string;
  text: string;
  completed: boolean;
  schedule: 'once' | 'daily';
}

export interface Checkin {
  date: string; // ISO string
  emotion: Emotion;
  intensity: number; // 1-5
}

export interface JournalEntry {
  id: string;
  date: string;
  text: string;
  mood: { emotion: Emotion; intensity: number; } | null;
}

export interface ChatMessage {
  sender: 'user' | 'ai' | 'proactive-ai';
  text: string;
}

export type ItemType = 'hat' | 'accessory' | 'aura';

export interface StoreItem {
  id: string;
  name: string;
  type: ItemType;
  cost: number;
  component: React.FC<React.SVGProps<SVGSVGElement>>;
}

export interface WellnessExercise {
  id: string;
  title: string;
  category: string;
  duration: string;
  content: string; // can contain markdown for formatting
}

export type View = 'home' | 'journal' | 'dashboard' | 'chat' | 'exercises';