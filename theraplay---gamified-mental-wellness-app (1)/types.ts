
export interface Task {
  id: string;
  text: string;
  completed: boolean;
}

export interface Checkin {
  date: string;
  score: number;
}

export interface JournalEntry {
  date: string;
  text: string;
  score: number; // The emotional score on the day of writing
}

export interface ChatMessage {
  role: 'user' | 'model';
  parts: { text: string }[];
}

export interface TheraplayData {
  user: {
    name: string | null;
  };
  tasks: Task[];
  checkins: Checkin[];
  journalEntries: JournalEntry[];
  progress: number;
  chatHistory: ChatMessage[];
  lastCheckinDate: string | null;
  lastProactiveMessageDate: string | null;
}
