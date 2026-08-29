import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const mockData = [
  { name: '/', views: 124 },
  { name: '/pricing', views: 86 },
  { name: '/features', views: 54 },
  { name: '/blog', views: 32 },
  { name: '/about', views: 18 },
];

const PageViewsChart = ({ data }) => {
  const chartData = data === undefined ? mockData : data;

  if (chartData.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] p-6 border border-gray-100 h-96 flex flex-col items-center justify-center text-center">
        <h3 className="text-lg font-semibold text-gray-800 mb-2">Top Pages</h3>
        <p className="text-gray-500 text-sm px-8">
          No data yet. Add the tracking snippet to your site to start collecting views.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] p-6 border border-gray-100 h-96 flex flex-col">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Top Pages</h3>
      <div className="flex-1 w-full h-full min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            layout="vertical"
            margin={{ top: 5, right: 20, left: 20, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#E5E7EB" />
            <XAxis type="number" hide={true} />
            <YAxis 
              dataKey="name" 
              type="category" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#4B5563', fontSize: 14 }}
              width={80}
            />
            <Tooltip 
              cursor={{ fill: '#F3F4F6' }}
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 15px -3px rgba(0,0,0,0.1)' }}
            />
            <Bar dataKey="views" radius={[0, 4, 4, 0]} barSize={24}>
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={index === 0 ? '#8B5CF6' : '#C4B5FD'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default PageViewsChart;
