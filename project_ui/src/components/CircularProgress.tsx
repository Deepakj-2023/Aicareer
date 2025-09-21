import React from 'react';

interface CircularProgressProps {
  percentage: number;
  color: string;
  bgColor: string;
  label: string;
}

const CircularProgress: React.FC<CircularProgressProps> = ({ 
  percentage, 
  color, 
  bgColor, 
  label 
}) => {
  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const strokeDasharray = circumference;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-24 h-24">
        <svg className="w-24 h-24 transform -rotate-90" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r={radius}
            stroke="currentColor"
            strokeWidth="8"
            fill="transparent"
            className={bgColor}
          />
          <circle
            cx="50"
            cy="50"
            r={radius}
            stroke="currentColor"
            strokeWidth="8"
            fill="transparent"
            strokeDasharray={strokeDasharray}
            strokeDashoffset={strokeDashoffset}
            className={`${color} transition-all duration-1000 ease-out`}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-white font-semibold text-lg">{percentage}%</span>
        </div>
      </div>
      <p className="text-gray-300 text-sm mt-2 text-center">{label}</p>
    </div>
  );
};

export default CircularProgress;