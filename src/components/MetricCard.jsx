import React from 'react';

const MetricCard = ({ title, value, trend, isPositive }) => {
  return (
    <div className="bg-white rounded-xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] p-6 border border-gray-100 flex flex-col justify-between hover:shadow-[0_4px_15px_-3px_rgba(139,92,246,0.15)] transition-shadow duration-300">
      <h3 className="text-sm font-medium text-gray-500 mb-2">{title}</h3>
      <div className="flex items-baseline gap-3">
        <span className="text-4xl font-bold text-gray-900 tracking-tight">{value}</span>
        {trend && (
          <span className={`text-sm font-medium ${isPositive ? 'text-green-600' : 'text-red-500'}`}>
            {isPositive ? '+' : ''}{trend}
          </span>
        )}
      </div>
    </div>
  );
};

export default MetricCard;
