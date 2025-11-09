
import React, { useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Checkin } from '../types';

interface HistoryProps {
  checkins: Checkin[];
}

export const History: React.FC<HistoryProps> = ({ checkins }) => {

  const chartData = useMemo(() => {
    return [...checkins]
      .sort((a, b) => a.date.localeCompare(b.date))
      .map(c => ({
        name: new Date(c.date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        mood: c.score,
      }));
  }, [checkins]);

  const averageMood = useMemo(() => {
    if (checkins.length === 0) return 0;
    const sum = checkins.reduce((acc, c) => acc + c.score, 0);
    return (sum / checkins.length).toFixed(1);
  }, [checkins]);

  return (
    <div className="p-4 pb-20 max-w-lg mx-auto">
      <header className="text-center mb-8">
        <h2 className="text-3xl font-bold text-purple-300">My Progress</h2>
        <p className="text-gray-400">Visualize your wellness journey.</p>
      </header>
      
      <div className="bg-gray-800 rounded-xl p-4 mb-8">
        <h3 className="text-xl font-semibold mb-4 text-center">Mood Over Time</h3>
        {chartData.length > 1 ? (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart
              data={chartData}
              margin={{
                top: 5,
                right: 20,
                left: -10,
                bottom: 5,
              }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#4A5568" />
              <XAxis dataKey="name" stroke="#A78BFA" />
              <YAxis domain={[1, 20]} stroke="#A78BFA" />
              <Tooltip
                  contentStyle={{
                      backgroundColor: '#2D3748',
                      border: '1px solid #4A5568'
                  }}
                  labelStyle={{ color: '#E2E8F0' }}
              />
              <Legend />
              <Line type="monotone" dataKey="mood" stroke="#8B5CF6" strokeWidth={2} activeDot={{ r: 8 }} />
            </LineChart>
          </ResponsiveContainer>
        ) : (
            <p className="text-center text-gray-500 h-[300px] flex items-center justify-center">Not enough data to display a chart. Keep checking in!</p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-center">
        <div className="bg-gray-800 p-4 rounded-xl">
            <h4 className="text-lg font-semibold text-purple-300">Total Check-ins</h4>
            <p className="text-4xl font-bold">{checkins.length}</p>
        </div>
        <div className="bg-gray-800 p-4 rounded-xl">
            <h4 className="text-lg font-semibold text-purple-300">Average Mood</h4>
            <p className="text-4xl font-bold">{averageMood}</p>
        </div>
      </div>
    </div>
  );
};
