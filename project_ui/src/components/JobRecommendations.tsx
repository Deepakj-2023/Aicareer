import React from 'react';
import { MapPin, DollarSign, Clock, Briefcase } from 'lucide-react';

const JobRecommendations = () => {
  const jobs = [
    {
      id: 1,
      title: "Senior Frontend Developer",
      company: "TechCorp Inc.",
      location: "San Francisco, CA",
      salary: "$120,000 - $150,000",
      deadline: "2024-02-15",
      type: "Full-time",
      match: 92
    },
    {
      id: 2,
      title: "AI Research Engineer",
      company: "InnovateLab",
      location: "New York, NY",
      salary: "$140,000 - $180,000",
      deadline: "2024-02-20",
      type: "Full-time",
      match: 88
    },
    {
      id: 3,
      title: "Product Manager",
      company: "StartupXYZ",
      location: "Austin, TX",
      salary: "$110,000 - $140,000",
      deadline: "2024-02-18",
      type: "Remote",
      match: 85
    }
  ];

  return (
    <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20">
      <h2 className="text-xl font-semibold text-white mb-6 flex items-center">
        <Briefcase className="h-6 w-6 mr-2 text-blue-400" />
        Job Recommendations
      </h2>
      <div className="space-y-4">
        {jobs.map((job) => (
          <div 
            key={job.id}
            className="bg-white/5 rounded-lg p-4 border border-white/10 hover:bg-white/10 transition-all duration-300 cursor-pointer group"
          >
            <div className="flex justify-between items-start mb-3">
              <div>
                <h3 className="text-white font-semibold group-hover:text-blue-400 transition-colors">
                  {job.title}
                </h3>
                <p className="text-gray-300 text-sm">{job.company}</p>
              </div>
              <div className="text-right">
                <span className="bg-green-600 text-white px-2 py-1 rounded-full text-xs font-medium">
                  {job.match}% Match
                </span>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div className="flex items-center text-gray-300">
                <MapPin className="h-4 w-4 mr-1 text-blue-400" />
                {job.location}
              </div>
              <div className="flex items-center text-gray-300">
                <DollarSign className="h-4 w-4 mr-1 text-green-400" />
                {job.salary}
              </div>
              <div className="flex items-center text-gray-300">
                <Clock className="h-4 w-4 mr-1 text-yellow-400" />
                {job.deadline}
              </div>
              <div className="flex items-center text-gray-300">
                <Briefcase className="h-4 w-4 mr-1 text-purple-400" />
                {job.type}
              </div>
            </div>
            
            <button className="w-full mt-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white py-2 rounded-lg font-medium hover:shadow-lg transition-all duration-300">
              Apply Now
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default JobRecommendations;