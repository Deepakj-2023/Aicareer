import React, { useState, useEffect } from 'react';
import { Calendar, Clock, Target, CheckCircle, AlertCircle, Play } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Navigation from '../components/Navigation';

interface Assignment {
  id: string;
  title: string;
  type: string;
  difficulty: string;
  duration: string;
  deadline: string;
  status: string;
  progress: number;
  description: string;
}

const PracticesPage: React.FC = () => {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  
  useEffect(() => {
    const fetchAssignments = async () => {
      try {
        const res = await fetch('http://127.0.0.1:8000/practices/');
        if (!res.ok) throw new Error('Failed to fetch data');
        const data = await res.json();
        const assignmentArray = Array.isArray(data.stages) ? data.stages : [];

        setAssignments(
          assignmentArray.map((a: any, idx: number) => ({
            id: a.id || idx.toString(),
            title: a.title || 'Untitled',
            type: a.type || 'interview',
            difficulty: a.difficulty || 'Medium',
            duration: a.duration || '45 min',
            deadline: a.deadline || '',
            status: normalizeStatus(a.status),
            progress: a.progress || 0,
            description: a.description || ''
          }))
        );
      } catch (err) {
        console.error('Error fetching assignments:', err);
        setAssignments([]);
      } finally {
        setLoading(false);
      }
    };

    fetchAssignments();
  }, []);

  const normalizeStatus = (status: string) => {
    switch (status) {
      case 'completed':
      case 'in-progress':
      case 'scheduled':
        return status;
      case 'pending':
      default:
        return 'in-progress';
    }
  };

  const handleStartPractice = (practiceId: string) => {
    navigate(`/tests/${practiceId}`);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-5 w-5 text-green-400" />;
      case 'in-progress': return <Play className="h-5 w-5 text-blue-400" />;
      case 'scheduled': return <Calendar className="h-5 w-5 text-yellow-400" />;
      default: return <AlertCircle className="h-5 w-5 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'from-green-500 to-emerald-600';
      case 'in-progress': return 'from-blue-500 to-indigo-600';
      case 'scheduled': return 'from-yellow-500 to-orange-600';
      default: return 'from-gray-500 to-gray-600';
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy': return 'text-green-400';
      case 'Medium': return 'text-yellow-400';
      case 'Hard': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  const categories = [
    { id: 'all', label: 'All Tasks', count: assignments.length },
    { id: 'aptitude', label: 'Aptitude Tests', count: assignments.filter(a => a.type.toLowerCase() === 'aptitude').length },
    { id: 'interview', label: 'Interview Practice', count: assignments.filter(a => a.type.toLowerCase() === 'interview').length },
    { id: 'subject', label: 'Subject Practice', count: assignments.filter(a => a.type.toLowerCase() === 'subject').length }
  ];

  const filteredAssignments =
    selectedCategory === 'all'
      ? assignments
      : assignments.filter(a => a.type.toLowerCase() === selectedCategory);

  if (loading) return <div className="text-white text-center py-20">Loading assignments...</div>;

  return (
    <div className="min-h-screen p-6 bg-gradient-to-br from-gray-900 via-gray-800 to-black">
      <Navigation />
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-white mb-8">Practice & Assessments</h1>

        <div className="flex space-x-2 mb-8">
          {categories.map(category => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`px-4 py-2 rounded-lg font-medium transition-all duration-300
                ${selectedCategory === category.id
                  ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white'
                  : 'bg-white/10 text-gray-300 hover:bg-white/20'}`}
            >
              {category.label} ({category.count})
            </button>
          ))}
        </div>

        {filteredAssignments.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredAssignments.map(assignment => (
              <div
                key={assignment.id}
                className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20 hover:bg-white/15 transition-all duration-300 group"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center space-x-2">
                    {getStatusIcon(assignment.status)}
                    <h3 className="text-white font-semibold group-hover:text-blue-400 transition-colors">
                      {assignment.title}
                    </h3>
                  </div>
                  <span className={`text-sm font-medium ${getDifficultyColor(assignment.difficulty)}`}>
                    {assignment.difficulty}
                  </span>
                </div>

                <p className="text-gray-300 text-sm mb-4 line-clamp-2">{assignment.description}</p>

                <div className="flex items-center justify-between mb-4 text-sm text-gray-300">
                  <div className="flex items-center space-x-1">
                    <Clock className="h-4 w-4" />
                    <span>{assignment.duration}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Calendar className="h-4 w-4" />
                    <span>{assignment.deadline}</span>
                  </div>
                </div>

                <button
                  onClick={() => handleStartPractice(assignment.id)}
                  className={`w-full py-3 rounded-lg font-medium transition-all duration-300 hover:shadow-lg transform hover:scale-105 bg-gradient-to-r ${getStatusColor(assignment.status)} text-white`}
                >
                  {assignment.status === 'completed' ? 'Review Results' :
                   assignment.status === 'in-progress' ? 'Continue' :
                   assignment.status === 'scheduled' ? 'Join Session' : 'Start Practice'}
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <Target className="h-16 w-16 text-gray-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-400 mb-2">No assignments found</h3>
            <p className="text-gray-500">Try selecting a different category or check back later.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PracticesPage;
