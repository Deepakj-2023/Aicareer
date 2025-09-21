import React from 'react';

const ProgressChart = () => {
  const data = [
    { month: 'Jan', aptitude: 45, interview: 40 },
    { month: 'Feb', aptitude: 52, interview: 48 },
    { month: 'Mar', aptitude: 61, interview: 55 },
    { month: 'Apr', aptitude: 68, interview: 65 },
    { month: 'May', aptitude: 72, interview: 70 },
    { month: 'Jun', aptitude: 78, interview: 82 }
  ];

  const maxScore = 100;

  return (
    <div className="h-80 relative">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-6">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
            <span className="text-gray-300 text-sm">Aptitude Score</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            <span className="text-gray-300 text-sm">Interview Score</span>
          </div>
        </div>
      </div>

      <svg className="w-full h-64" viewBox="0 0 600 200">
        {/* Grid lines */}
        {[0, 25, 50, 75, 100].map((value, index) => (
          <line
            key={index}
            x1="50"
            y1={180 - (value * 1.6)}
            x2="550"
            y2={180 - (value * 1.6)}
            stroke="rgba(255,255,255,0.1)"
            strokeWidth="1"
          />
        ))}

        {/* Y-axis labels */}
        {[0, 25, 50, 75, 100].map((value, index) => (
          <text
            key={index}
            x="40"
            y={185 - (value * 1.6)}
            fill="rgba(255,255,255,0.6)"
            fontSize="12"
            textAnchor="end"
          >
            {value}
          </text>
        ))}

        {/* X-axis labels */}
        {data.map((item, index) => (
          <text
            key={index}
            x={50 + (index * 80) + 40}
            y="195"
            fill="rgba(255,255,255,0.6)"
            fontSize="12"
            textAnchor="middle"
          >
            {item.month}
          </text>
        ))}

        {/* Aptitude line */}
        <polyline
          fill="none"
          stroke="rgb(59, 130, 246)"
          strokeWidth="3"
          points={data.map((item, index) => 
            `${50 + (index * 80) + 40},${180 - (item.aptitude * 1.6)}`
          ).join(' ')}
        />

        {/* Interview line */}
        <polyline
          fill="none"
          stroke="rgb(34, 197, 94)"
          strokeWidth="3"
          points={data.map((item, index) => 
            `${50 + (index * 80) + 40},${180 - (item.interview * 1.6)}`
          ).join(' ')}
        />

        {/* Data points */}
        {data.map((item, index) => (
          <g key={index}>
            <circle
              cx={50 + (index * 80) + 40}
              cy={180 - (item.aptitude * 1.6)}
              r="4"
              fill="rgb(59, 130, 246)"
            />
            <circle
              cx={50 + (index * 80) + 40}
              cy={180 - (item.interview * 1.6)}
              r="4"
              fill="rgb(34, 197, 94)"
            />
          </g>
        ))}
      </svg>
    </div>
  );
};

export default ProgressChart;