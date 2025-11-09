
import React, { useState, useEffect, useCallback } from 'react';
import { TheraplayData, Task, ChatMessage } from './types';
import { Onboarding } from './components/Onboarding';
import { Dashboard } from './components/Dashboard';
import { Chatbot } from './components/Chatbot';
import { Journal } from './components/Journal';
import { History } from './components/History';
import { BottomNav } from './components/BottomNav';

const getToday = () => new Date().toISOString().split('T')[0];

const defaultTasks: Omit<Task, 'id' | 'completed'>[] = [
    { text: "Take a 10-minute walk" },
    { text: "5 minutes of mindfulness" },
    { text: "Call a friend or family member" },
    { text: "Write down one thing you're grateful for" },
];

const App: React.FC = () => {
    const [data, setData] = useState<TheraplayData | null>(null);
    const [view, setView] = useState('dashboard');
    const [isLoading, setIsLoading] = useState(true);

    // Load data from localStorage on initial render
    useEffect(() => {
        try {
            const savedData = localStorage.getItem('theraplayData');
            if (savedData) {
                setData(JSON.parse(savedData));
            } else {
                // New user state, no name yet
                setData({
                    user: { name: null },
                    tasks: [],
                    checkins: [],
                    journalEntries: [],
                    progress: 50,
                    chatHistory: [{ role: 'model', parts: [{ text: "Hello! I'm Spark, your friendly companion. I'm here to support you on your wellness adventure. Let's start by doing your first daily check-in!" }] }],
                    lastCheckinDate: null,
                    lastProactiveMessageDate: null,
                });
            }
        } catch (error) {
            console.error("Failed to load data from localStorage", error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Save data to localStorage whenever it changes
    useEffect(() => {
        if (data) {
            localStorage.setItem('theraplayData', JSON.stringify(data));
        }
    }, [data]);
    
    // Daily Reset Logic
    useEffect(() => {
        if (!data || !data.user.name) return;

        const today = getToday();
        const lastDate = data.tasks.length > 0 ? localStorage.getItem('theraplayLastTaskDate') : null;

        if (lastDate !== today) {
            const oldTasks = data.tasks;
            const missedTasks = oldTasks.filter(t => !t.completed).length;
            const progressPenalty = missedTasks * 5;

            const newTasks = defaultTasks.map(t => ({...t, id: crypto.randomUUID(), completed: false}));

            setData(prev => prev ? ({
                ...prev,
                tasks: newTasks,
                progress: Math.max(0, prev.progress - progressPenalty),
            }) : prev);
            localStorage.setItem('theraplayLastTaskDate', today);
            
            // PWA Notification logic
            if ('Notification' in window && Notification.permission === 'granted') {
                 new Notification('Theraplay: New Day, New Quests!', {
                    body: "Your daily wellness quests are ready for you.",
                    icon: '/icon-192x192.png',
                });
            }
        }
    }, [data]);

    // Proactive Chatbot Logic
    useEffect(() => {
        if (!data || data.checkins.length < 3) return;
        const today = getToday();
        if (data.lastProactiveMessageDate === today) return;

        const lastThreeCheckins = [...data.checkins].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
        
        if (lastThreeCheckins.length === 3 && lastThreeCheckins.every(c => c.score < 7)) {
            const proactiveMessage: ChatMessage = {
                role: 'model',
                parts: [{ text: "Hey, I noticed you've been feeling a bit down lately. Just wanted to check in and see how you're doing. I'm here to listen if you want to talk." }]
            };
            setData(d => d ? ({ ...d, chatHistory: [...d.chatHistory, proactiveMessage], lastProactiveMessageDate: today }) : d);
            setView('chat');
        }
    }, [data?.checkins]);

    const handleOnboardingComplete = (name: string) => {
        // Request notification permission on onboarding
        if ('Notification' in window) {
            Notification.requestPermission();
        }

        setData(prev => {
            const newTasks = defaultTasks.map(t => ({...t, id: crypto.randomUUID(), completed: false}));
            localStorage.setItem('theraplayLastTaskDate', getToday());
            return prev ? ({...prev, user: { name }, tasks: newTasks }) : prev
        });
    };
    
    const handleToggleTask = useCallback((id: string) => {
        setData(prev => {
            if (!prev) return null;
            let progressChange = 0;
            const newTasks = prev.tasks.map(task => {
                if (task.id === id) {
                    progressChange = task.completed ? -10 : 10;
                    return { ...task, completed: !task.completed };
                }
                return task;
            });
            const newProgress = Math.min(100, Math.max(0, prev.progress + progressChange));
            return { ...prev, tasks: newTasks, progress: newProgress };
        });
    }, []);
    
    const handleAddTask = useCallback((text: string) => {
        const newTask: Task = { id: crypto.randomUUID(), text, completed: false };
        setData(prev => prev ? ({ ...prev, tasks: [...prev.tasks, newTask] }) : null);
    }, []);

    const handleCheckin = useCallback((score: number) => {
        const today = getToday();
        const newCheckin = { date: today, score };
        setData(prev => {
            if (!prev) return null;
            // Remove today's checkin if it exists, to update it
            const otherCheckins = prev.checkins.filter(c => c.date !== today);
            return { ...prev, checkins: [...otherCheckins, newCheckin], lastCheckinDate: today };
        });
    }, []);
    
    const handleAddJournalEntry = useCallback((text: string) => {
        const today = getToday();
        const checkinToday = data?.checkins.find(c => c.date === today);
        const score = checkinToday ? checkinToday.score : (data?.checkins[data.checkins.length-1]?.score || 10);
        
        const newEntry = { date: today, text, score };
        setData(prev => prev ? ({ ...prev, journalEntries: [...prev.journalEntries, newEntry] }) : null);
    }, [data?.checkins]);
    
    const setChatHistory = useCallback((newHistory: ChatMessage[]) => {
        setData(prev => prev ? ({...prev, chatHistory: newHistory}) : null)
    }, []);

    if (isLoading) {
        return <div className="min-h-screen flex items-center justify-center bg-gray-900"><div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div></div>;
    }

    if (!data?.user.name) {
        return <Onboarding onComplete={handleOnboardingComplete} />;
    }

    const renderView = () => {
        switch (view) {
            case 'dashboard':
                return <Dashboard
                    name={data.user.name}
                    tasks={data.tasks}
                    checkins={data.checkins}
                    progress={data.progress}
                    lastCheckinDate={data.lastCheckinDate}
                    onCheckin={handleCheckin}
                    onToggleTask={handleToggleTask}
                    onAddTask={handleAddTask}
                />;
            case 'chat':
                return <Chatbot chatHistory={data.chatHistory} setChatHistory={setChatHistory} />;
            case 'journal':
                 const latestCheckin = data.checkins.length > 0 ? [...data.checkins].sort((a, b) => b.date.localeCompare(a.date))[0] : null;
                return <Journal entries={data.journalEntries} onAddEntry={handleAddJournalEntry} latestCheckinScore={latestCheckin?.score || null} />;
            case 'history':
                return <History checkins={data.checkins} />;
            default:
                return <div>Not Found</div>;
        }
    };

    return (
        <div className="font-sans">
            <main className="pb-16">{renderView()}</main>
            <BottomNav activeView={view} setView={setView} />
        </div>
    );
};

export default App;
