import React, { useState, useEffect } from 'react';
import { Brain, Target, TrendingUp, Users, Briefcase, GraduationCap } from 'lucide-react';
import Navigation from '../components/Navigation';

const HomePage = () => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const careerImages = [
    {
      title: "AI & Machine Learning",
      icon: Brain,
      color: "from-purple-600 to-blue-600"
    },
    {
      title: "Software Development",
      icon: Target,
      color: "from-blue-600 to-teal-600"
    },
    {
      title: "Data Science",
      icon: TrendingUp,
      color: "from-teal-600 to-green-600"
    },
    {
      title: "Project Management",
      icon: Users,
      color: "from-green-600 to-yellow-600"
    },
    {
      title: "Business Analysis",
      icon: Briefcase,
      color: "from-yellow-600 to-orange-600"
    },
    {
      title: "Digital Marketing",
      icon: GraduationCap,
      color: "from-orange-600 to-red-600"
    }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % careerImages.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [careerImages.length]);

  return (
    <div>

      <Navigation/>
       <div className="min-h-screen flex flex-col items-center justify-center p-8">
      <div className="text-center mb-12">
        <h1 className="text-6xl font-bold text-white mb-6">
          AI-Powered Career
          <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            {' '}Guidance
          </span>
        </h1>
        <p className="text-xl text-gray-300 max-w-2xl mx-auto">
          Discover your potential, master your skills, and accelerate your career journey with our intelligent guidance system
        </p>
      </div>

      <div className="relative w-80 h-80 mb-12">
        {careerImages.map((career, index) => {
          const Icon = career.icon;
          return (
            <div
              key={index}
              className={`absolute inset-0 flex items-center justify-center transition-all duration-1000 ${
                index === currentImageIndex 
                  ? 'opacity-100 scale-100 rotate-0' 
                  : 'opacity-0 scale-75 rotate-12'
              }`}
            >
              <div className={`w-72 h-72 rounded-full bg-gradient-to-br ${career.color} flex flex-col items-center justify-center shadow-2xl`}>
                <Icon className="h-24 w-24 text-white mb-4" />
                <h3 className="text-white text-xl font-semibold text-center px-4">
                  {career.title}
                </h3>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
        <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20">
          <Brain className="h-12 w-12 text-blue-400 mb-4" />
          <h3 className="text-white text-xl font-semibold mb-2">AI Assessment</h3>
          <p className="text-gray-300">Advanced aptitude and skill evaluation powered by machine learning</p>
        </div>
        <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20">
          <Target className="h-12 w-12 text-green-400 mb-4" />
          <h3 className="text-white text-xl font-semibold mb-2">Personalized Paths</h3>
          <p className="text-gray-300">Tailored career roadmaps based on your unique profile and goals</p>
        </div>
        <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20">
          <TrendingUp className="h-12 w-12 text-purple-400 mb-4" />
          <h3 className="text-white text-xl font-semibold mb-2">Progress Tracking</h3>
          <p className="text-gray-300">Real-time monitoring and dynamic adjustment of your career journey</p>
        </div>
      </div>
    </div>
    </div>
   
  );
};

export default HomePage;