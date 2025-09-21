import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import Dashboard from './pages/Dashboard';
import PracticesPage from './pages/PracticesPage';
import PlanningPage from './pages/PlanningPage';
import TutorPage from './pages/TutorPage';
import TestPage from './pages/TestPage'; 
import Navigation from './components/Navigation';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-800">
        <Routes>
          <Route path='/' element={<HomePage />} />
          <Route path='/dashboard' element={<Dashboard />} />
          <Route path='/practices' element={<PracticesPage />} />
          <Route path='/planning' element={<PlanningPage />} />
          <Route path='/tutor' element={<TutorPage />} />
          <Route path='/tests/:id' element={<TestPage />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
