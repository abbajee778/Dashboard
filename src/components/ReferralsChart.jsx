import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

const mockData = [
  { name: 'Google', value: 45 },
  { name: 'Direct', value: 25 },
  { name: 'Twitter/X', value: 15 },
  { name: 'LinkedIn', value: 10 },
  { name: 'Other', value: 5 },
];

const COLORS = ['#8B5CF6', '#C4B5FD', '#F59E0B', '#3B82F6', '#9CA3AF'];

const ReferralsChart = ({ data }) => {
  const chartData = data === undefined ? mockData : data;

  if (chartData.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] p-6 border border-gray-100 h-96 flex flex-col items-center justify-center text-center">
        <h3 className="text-lg font-semibold text-gray-800 mb-2">Top Referral Sources</h3>
        <p className="text-gray-500 text-sm px-8">
          No data yet. Add the tracking snippet to your site to start collecting views.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] p-6 border border-gray-100 h-96 flex flex-col">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Top Referral Sources</h3>
      <div className="flex-1 w-full h-full min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={80}
              outerRadius={110}
              paddingAngle={2}
              dataKey="value"
              stroke="none"
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip 
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 15px -3px rgba(0,0,0,0.1)' }}
              itemStyle={{ color: '#1F2937', fontWeight: 500 }}
            />
            <Legend 
              verticalAlign="bottom" 
              height={36} 
              iconType="circle"
              wrapperStyle={{ fontSize: '14px', paddingTop: '10px' }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default ReferralsChart;
