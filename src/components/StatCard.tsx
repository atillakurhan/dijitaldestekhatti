import React from 'react';

interface StatCardProps {
  title: string;
  value: string;
  icon: React.ReactElement;
  color: 'orange' | 'green' | 'blue' | 'purple';
}

const StatCard = ({ title, value, icon, color }: StatCardProps) => {
  const colorClasses: Record<string, string> = {
    orange: 'bg-orange-500',
    green: 'bg-green-500',
    blue: 'bg-blue-500',
    purple: 'bg-purple-500'
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 md:p-6 transition-colors">
      <div className="flex items-center justify-between mb-2">
        <div className={`${colorClasses[color]} p-2 md:p-3 rounded-lg text-white`}>
          {React.cloneElement(icon, { size: 20 })}
        </div>
      </div>
      <p className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-gray-100">{value}</p>
      <p className="text-xs md:text-sm text-gray-600 dark:text-gray-400">{title}</p>
    </div>
  );
};

export default StatCard;

