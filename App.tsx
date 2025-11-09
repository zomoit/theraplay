import React, { useState, useEffect, useCallback } from 'react';
import { useLocalStorage } from './hooks/useLocalStorage';
import Onboarding from './components/Onboarding';
import Avatar from './components/Avatar';
import TaskList from './components/TaskList';
import CheckinModal from './components/CheckinModal';
import BottomNav from './components/BottomNav';
import Journal from './components/Journal';
import Dashboard from './components/Dashboard';
import Chatbot from './components/Chatbot';
import Exercises from './components/Exercises';
import RewardsModal from './components/RewardsModal';
import { getChatbotResponse } from './services/geminiService';
import { generateTwoWeeksData } from './data/sampleData';
import type { User, Task, Checkin, JournalEntry, ChatMessage, View, Emotion } from './types';

const App: React.FC = () => {
  const [user, setUser] = useLocalStorage<User | null>('theraplay-user', null);
  const [tasks, setTasks] = useLocalStorage<Task[]>('theraplay-tasks', []);
  const [checkins, setCheckins] = useLocalStorage<Checkin[]>('theraplay-checkins', []);
  const [journalEntries, setJournalEntries] = useLocalStorage<JournalEntry[]>('theraplay-journal', []);
  const [chatHistory, setChatHistory] = useLocalStorage<ChatMessage[]>('theraplay-chat', []);

  const [view, setView] = useState<View>('home');
  const [showCheckinModal, setShowCheckinModal] = useState(false);
  const [showRewardsModal, setShowRewardsModal] = useState(false);

  // Effect to seed data for a 2-week demo on first load
  useEffect(() => {
    // Only seed if user and checkins are not present
    if (!user && checkins.length === 0 && tasks.length === 0) {
      console.log('Seeding two weeks of sample data...');
      const { sampleUser, sampleTasks, sampleCheckins } = generateTwoWeeksData();
      setUser(sampleUser);
      setTasks(sampleTasks);
      setCheckins(sampleCheckins);
    }
  }, [user, checkins, tasks, setUser, setTasks, setCheckins]);
  
  const latestCheckin = checkins.length > 0 ? checkins[checkins.length - 1] : null;
  
  // Effect to migrate old user data structure to new one
  useEffect(() => {
    if (user && (user.wellnessPoints === undefined || user.unlockedItems === undefined || user.equippedItems === undefined)) {
        setUser({
            ...user,
            wellnessPoints: user.wellnessPoints ?? 0,
            unlockedItems: user.unlockedItems ?? [],
            equippedItems: user.equippedItems ?? {},
        });
    }
  }, [user, setUser]);

  const handleTaskCompletion = (taskId: string) => {
    let pointsChange = 0;
    setTasks(prevTasks =>
      prevTasks.map(task => {
        if (task.id === taskId) {
          pointsChange = task.completed ? -5 : 5;
          return { ...task, completed: !task.completed };
        }
        return task;
      })
    );
    if (user) {
        setUser(prevUser => prevUser ? { ...prevUser, wellnessPoints: prevUser.wellnessPoints + pointsChange } : null);
    }
  };
  
  const checkProactiveChat = useCallback(() => {
    if (checkins.length >= 3) {
      const lastThreeCheckins = checkins.slice(-3);
      const negativeEmotions: Emotion[] = ['Sad', 'Angry', 'Anxious'];
      const allLowScores = lastThreeCheckins.every(c => negativeEmotions.includes(c.emotion));
      if (allLowScores) {
        const lastMessage = chatHistory.length > 0 ? chatHistory[chatHistory.length - 1] : null;
        if (lastMessage?.sender !== 'proactive-ai') {
           setChatHistory(prev => [
            ...prev, 
            { sender: 'proactive-ai', text: `Hey ${user?.name || ''}, I noticed you've been feeling down lately. Is there anything you'd like to talk about? I'm here to listen.` }
          ]);
           setView('chat');
        }
      }
    }
  }, [checkins, chatHistory.length, user, setChatHistory]);
  
  useEffect(() => {
    checkProactiveChat();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [checkins]);


  const handleCheckin = (result: { emotion: Emotion; intensity: number }) => {
    const newCheckin: Checkin = { 
      date: new Date().toISOString(), 
      emotion: result.emotion,
      intensity: result.intensity
    };
    setCheckins(prev => [...prev, newCheckin]);
    setShowCheckinModal(false);
    if(user) {
        setUser(prevUser => prevUser ? { ...prevUser, wellnessPoints: prevUser.wellnessPoints + 10 } : null);
    }
  };
  
  if (!user) {
    return <Onboarding onOnboard={setUser} />;
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white font-sans flex flex-col">
      {showCheckinModal && <CheckinModal onCheckin={handleCheckin} onClose={() => setShowCheckinModal(false)} />}
      {showRewardsModal && user && <RewardsModal user={user} setUser={setUser} onClose={() => setShowRewardsModal(false)} />}
      
      <main className="flex-grow p-4 pb-24 overflow-y-auto">
        <header className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-indigo-400">Hello, {user.name}</h1>
            <p className="text-gray-400">Ready to level up your day?</p>
            <div className="flex items-center mt-2">
                <span className="text-yellow-400 text-lg font-bold">{user.wellnessPoints ?? 0}</span>
                <span className="ml-1 text-gray-400">Wellness Points</span>
            </div>
          </div>
          <Avatar 
            mood={latestCheckin ? { emotion: latestCheckin.emotion, intensity: latestCheckin.intensity } : undefined}
            equippedItems={user.equippedItems}
            onClick={() => setShowRewardsModal(true)}
          />
        </header>

        {view === 'home' && (
          <div className="animate-fade-in">
            <button
                onClick={() => setShowCheckinModal(true)}
                className="w-full bg-teal-500 hover:bg-teal-600 text-white font-bold py-3 px-4 rounded-lg transition-transform transform hover:scale-105 mb-6"
              >
                Daily Check-in
            </button>

            <div className="mb-6">
              <h2 className="text-xl font-semibold mb-3">Today's Quests</h2>
            </div>
            <TaskList tasks={tasks} setTasks={setTasks} onToggle={handleTaskCompletion} />
          </div>
        )}

        {view === 'journal' && <Journal entries={journalEntries} setEntries={setJournalEntries} latestCheckin={latestCheckin}/>}
        {view === 'exercises' && <Exercises />}
        {view === 'dashboard' && <Dashboard checkins={checkins} tasks={tasks} />}
        {view === 'chat' && <Chatbot history={chatHistory} setHistory={setChatHistory} getResponse={getChatbotResponse} />}

      </main>

      <BottomNav currentView={view} setView={setView} />
    </div>
  );
};

export default App;