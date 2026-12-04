import { BrowserRouter, Routes, Route, Link, Navigate, useLocation } from 'react-router-dom';
import { Building2, PenLine, BarChart3 } from 'lucide-react';
import Centres from './pages/Centres.jsx';
import CentreDetail from './pages/CentreDetail.jsx';
import FeedbackForm from './pages/FeedbackForm.jsx';
import Analytics from './pages/Analytics.jsx';
import { getEmail } from './api.js';

// Purane email links (/?email=...) seedha review form par jaate hain
function Home() {
  const { search } = useLocation();
  return new URLSearchParams(search).get('email') ? <Navigate to={`/write${search}`} replace /> : <Centres />;
}

export default function App() {
  getEmail();
  return (
    <BrowserRouter>
      <nav className="navbar">
        <Link to="/" className="navbar-brand">EvalEase</Link>
        <div className="navbar-links">
          <Link to="/"><Building2 size={16} /> Centres</Link>
          <Link to="/write"><PenLine size={16} /> Write Review</Link>
          <Link to="/analytics"><BarChart3 size={16} /> Analytics</Link>
        </div>
      </nav>
      <main className="page-container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/centre/:name" element={<CentreDetail />} />
          <Route path="/write" element={<FeedbackForm />} />
          <Route path="/analytics" element={<Analytics />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}
