import { BrowserRouter, Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import AboutPage from './pages/AboutPage';
import FeaturesPage from './pages/FeaturesPage';
import PricingPage from './pages/PricingPage';
import ContactPage from './pages/ContactPage';
import PassengerLanding from './pages/PassengerLanding';
import PassengerBagStatus from './pages/PassengerBagStatus';
import ConductorLogin from './pages/ConductorLogin';
import ConductorDashboard from './pages/ConductorDashboard';
import TestLogin from './pages/TestLogin';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Landing Page at Root */}
        <Route path="/" element={<LandingPage />} />
        
        {/* Info Pages */}
        <Route path="/about" element={<AboutPage />} />
        <Route path="/features" element={<FeaturesPage />} />
        <Route path="/pricing" element={<PricingPage />} />
        <Route path="/contact" element={<ContactPage />} />
        
        {/* Passenger Routes - Public Interface */}
        <Route path="/track" element={<PassengerLanding />} />
        <Route path="/track-bag/:pnr" element={<PassengerBagStatus />} />

        {/* Conductor Routes - Protected Interface */}
        <Route path="/conductor/login" element={<ConductorLogin />} />
        <Route path="/conductor/dashboard" element={<ConductorDashboard />} />
        
        {/* Test Route */}
        <Route path="/test" element={<TestLogin />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
