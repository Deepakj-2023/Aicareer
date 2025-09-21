import React from 'react';
import { Code, Brain, Briefcase, TrendingUp } from 'lucide-react';

const CareerTracker = () => {
  const careerPlans = [
    {
      id: 1,
      title: "Full Stack Developer",
      icon: Code,
      progress: 65,
      stage: "Intermediate",
      color: "from-blue-500 to-purple-600"
    },
    {
      id: 2,
      title: "AI/ML Engineer",
      icon: Brain,
      progress: 40,
      stage: "Learning",
      color: "from-purple-500 to-pink-600"
    },
    {
      id: 3,
      title: "Product Manager",
      icon: Briefcase,
      progress: 25,
      stage: "Exploring",
      color: "from-green-500 to-teal-600"
    },
    {
      id: 4,
      title: "Data Scientist",
      icon: TrendingUp,
      progress: 80,
      stage: "Advanced",
      color: "from-orange-500 to-red-600"
    }
  ];

  return (
    <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20">
      <h2 className="text-xl font-semibold text-white mb-6">Career Path Tracking</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {careerPlans.map((plan) => {
          const Icon = plan.icon;
          return (
            <div 
              key={plan.id}
              className="bg-white/5 rounded-lg p-4 border border-white/10 hover:bg-white/10 transition-all duration-300 cursor-pointer group"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-3">
                  <div className={`p-2 rounded-lg bg-gradient-to-br ${plan.color}`}>
                    <Icon className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-white font-medium text-sm group-hover:text-blue-400 transition-colors">
                      {plan.title}
                    </h3>
                    <p className="text-gray-400 text-xs">{plan.stage}</p>
                  </div>
                </div>
                <span className="text-blue-400 font-semibold text-sm">{plan.progress}%</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div 
                  className={`bg-gradient-to-r ${plan.color} h-2 rounded-full transition-all duration-1000 ease-out`}
                  style={{ width: `${plan.progress}%` }}
                ></div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CareerTracker;