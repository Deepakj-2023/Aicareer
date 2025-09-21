import React, { useState, useEffect } from 'react';
import { Target, ChevronRight, CheckCircle, Clock, Star } from 'lucide-react';
import Navigation from '../components/Navigation';

const PlanningPage = () => {
  const [careerPaths, setCareerPaths] = useState<any>({});
  const [selectedPath, setSelectedPath] = useState<string | null>(null);
  const [hoveredStage, setHoveredStage] = useState<number | null>(null);

  // Fetch available career tables
  useEffect(() => {
    const fetchTables = async () => {
      const res = await fetch('http://127.0.0.1:8000/career-tables');
      const data = await res.json();

      const paths: any = {};
      for (const table of data.career_tables) {
        // Remove "_career" and underscores
        const cleanKey = table.replace('_career', '').replace(/_/g, '');
        
        // Fetch stages for each table
        const stagesRes = await fetch(`http://127.0.0.1:8000/career-pathway/${cleanKey}`);
        const stagesData = await stagesRes.json();

        paths[cleanKey] = {
          title: cleanKey.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/_/g, ' '), // prettify
          color: "from-blue-500 to-purple-600", // you can assign different colors later
          stages: stagesData.stages
        };
      }

      setCareerPaths(paths);
      // Default select the first path
      if (Object.keys(paths).length > 0) {
        setSelectedPath(Object.keys(paths)[0]);
      }
    };

    fetchTables();
  }, []);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-400" />;
      case 'current':
        return <Clock className="h-5 w-5 text-blue-400" />;
      default:
        return <div className="h-5 w-5 rounded-full border-2 border-gray-400" />;
    }
  };

  const getStageBackground = (status: string, index: number) => {
    switch (status) {
      case 'completed':
        return 'bg-green-500/20 border-green-500/50';
      case 'current':
        return 'bg-blue-500/20 border-blue-500/50';
      default:
        return 'bg-white/10 border-white/20';
    }
  };

  const pathKeys = Object.keys(careerPaths);

  if (!selectedPath) {
    return <div className="text-white p-6">Loading career paths...</div>;
  }

  return (
    
    <div className="min-h-screen p-6">
      <Navigation/>
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-white">Career Planning</h1>
          <div className="flex items-center space-x-2">
            <Star className="h-6 w-6 text-yellow-400" />
            <span className="text-white font-medium">Personalized Roadmaps</span>
          </div>
        </div>

        {/* Career Path Selector */}
        <div className="flex space-x-4 mb-8">
          {pathKeys.map((pathKey) => (
            <button
              key={pathKey}
              onClick={() => setSelectedPath(pathKey)}
              className={`px-6 py-3 rounded-lg font-medium transition-all duration-300 ${
                selectedPath === pathKey
                  ? `bg-gradient-to-r ${careerPaths[pathKey].color} text-white shadow-lg`
                  : 'bg-white/10 text-gray-300 hover:bg-white/20'
              }`}
            >
              {careerPaths[pathKey].title}
            </button>
          ))}
        </div>

        {/* Selected Career Path */}
        <div className="bg-white/10 backdrop-blur-lg rounded-xl p-8 border border-white/20">
          <div className="flex items-center space-x-4 mb-8">
            <div className={`p-3 rounded-lg bg-gradient-to-r ${careerPaths[selectedPath].color}`}>
              <Target className="h-8 w-8 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">{careerPaths[selectedPath].title}</h2>
              <p className="text-gray-300">Complete roadmap with skill development stages</p>
            </div>
          </div>

          {/* Stages Timeline */}
          <div className="relative">
            {/* Connecting Line */}
            <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gradient-to-b from-blue-500 to-purple-600"></div>

            <div className="space-y-6">
              {careerPaths[selectedPath].stages.map((stage: any, index: number) => (
                <div 
                  key={stage.id}
                  className="relative flex items-start space-x-6"
                  onMouseEnter={() => setHoveredStage(stage.id)}
                  onMouseLeave={() => setHoveredStage(null)}
                >
                  {/* Stage Icon */}
                  <div className={`relative z-10 p-2 rounded-full ${getStageBackground(stage.status, index)} border-2`}>
                    {getStatusIcon(stage.status)}
                  </div>

                  {/* Stage Content */}
                  <div className={`flex-1 ${getStageBackground(stage.status, index)} rounded-lg p-6 border transition-all duration-300 ${
                    hoveredStage === stage.id ? 'scale-105 shadow-xl' : ''
                  }`}>
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-xl font-semibold text-white mb-1">{stage.title}</h3>
                        <p className="text-gray-300 text-sm">{stage.duration}</p>
                      </div>
                      <ChevronRight className={`h-6 w-6 text-gray-400 transition-transform duration-300 ${
                        hoveredStage === stage.id ? 'rotate-90' : ''
                      }`} />
                    </div>

                    {/* Skills */}
                    <div className="mb-4">
                      <p className="text-gray-300 text-sm mb-2">Key Skills:</p>
                      <div className="flex flex-wrap gap-2">
                        {stage.skills.map((skill: string, skillIndex: number) => (
                          <span 
                            key={skillIndex}
                            className="px-3 py-1 bg-white/10 rounded-full text-blue-400 text-sm border border-blue-400/30"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Concepts - Show on hover */}
                    {hoveredStage === stage.id && (
                      <div className="mt-4 p-4 bg-black/20 rounded-lg border border-white/10">
                        <p className="text-gray-300 text-sm mb-2 font-medium">Learning Concepts:</p>
                        <p className="text-gray-400 text-sm leading-relaxed">{stage.concepts}</p>
                      </div>
                    )}

                    {/* Progress bar for current stage */}
                    {stage.status === 'current' && (
                      <div className="mt-4">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-gray-300 text-sm">Progress</span>
                          <span className="text-blue-400 text-sm font-medium">65%</span>
                        </div>
                        <div className="w-full bg-gray-700 rounded-full h-2">
                          <div 
                            className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full transition-all duration-1000"
                            style={{ width: '65%' }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlanningPage;
