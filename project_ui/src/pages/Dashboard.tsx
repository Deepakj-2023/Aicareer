import React, { useEffect, useState } from 'react';
import { TrendingUp } from 'lucide-react';
import ProgressChart from '../components/ProgressChart';
import CircularProgress from '../components/CircularProgress';
import CareerTracker from '../components/CareerTracker';
import JobRecommendations from '../components/JobRecommendations';
import Navigation from '../components/Navigation';

const Dashboard = () => {
  const [chartData, setChartData] = useState<{ name: string; score: number }[]>([]);

  useEffect(() => {
    const fetchScores = async () => {
      try {
        // 👇 Replace with your FastAPI endpoint
        const res = await fetch("http://localhost:8000/graph-data");
        const data = await res.json();

        // Expecting backend to send something like:
        // { aptitude: [100,0,0], interview: [60,20,0,80,...] }
        const aptitudeAvg =
          data.aptitude.length > 0
            ? Math.round(
                data.aptitude.reduce((a: number, b: number) => a + b, 0) /
                  data.aptitude.length
              )
            : 0;

        const interviewAvg =
          data.interview.length > 0
            ? Math.round(
                data.interview.reduce((a: number, b: number) => a + b, 0) /
                  data.interview.length
              )
            : 0;

        setChartData([
          { name: 'Aptitude', score: aptitudeAvg },
          { name: 'Interview', score: interviewAvg },
        ]);
      } catch (err) {
        console.error("Failed to load chart data:", err);
      }
    };

    fetchScores();
  }, []);

  return (
    <div className="min-h-screen p-6">
      <Navigation />
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-white mb-8">Career Dashboard</h1>

        {/* Main Dashboard Area - 75% */}
        <div
          className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-6"
          style={{ minHeight: '75vh' }}
        >
          <div className="lg:col-span-3 space-y-6">
            {/* Progress Charts */}
            <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-white">Progress Overview</h2>
                <TrendingUp className="h-6 w-6 text-blue-400" />
              </div>
              {/* Pass dynamic data to chart */}
              <ProgressChart data={chartData} />
            </div>

            {/* Career Tracking Boxes */}
            <CareerTracker />
          </div>

          {/* Right Sidebar */}
          <div className="space-y-6">
            {/* Consistency Circle */}
            <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20">
              <h3 className="text-white font-semibold mb-4">Consistency</h3>
              <CircularProgress
                percentage={85}
                color="text-green-400"
                bgColor="text-green-900/30"
                label="Daily Tasks"
              />
            </div>

            {/* Resume ATS Score */}
            <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20">
              <h3 className="text-white font-semibold mb-4">Resume ATS Score</h3>
              <CircularProgress
                percentage={56}
                color="text-yellow-400"
                bgColor="text-yellow-900/30"
                label="ATS Match"
              />
            </div>

            {/* Overall Scores */}
<div className="bg-white/10 backdrop-blur-lg rounded-xl p-4 border border-white/20">
  <h3 className="text-white font-semibold mb-3">Overall Scores</h3>
  <div className="space-y-3">
    {chartData.map((item) => (
      <div key={item.name} className="flex justify-between items-center">
        <span className="text-gray-300 text-sm">{item.name}</span>
        <span
          className={
            item.name === "Aptitude"
              ? "text-blue-400 font-semibold"
              : "text-green-400 font-semibold"
          }
        >
          {item.score}/100
        </span>
      </div>
    ))}
  </div>
</div>
          </div>
        </div>

        {/* Job Recommendations - 25% */}
        <JobRecommendations />
      </div>
    </div>
  );
};

export default Dashboard;
