import { BrowserRouter, Routes, Route } from 'react-router-dom';
import PassengerLanding from './pages/PassengerLanding';
import PassengerBagStatus from './pages/PassengerBagStatus';
import ConductorLogin from './pages/ConductorLogin';
import ConductorDashboard from './pages/ConductorDashboard';
import TestLogin from './pages/TestLogin';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Passenger Routes - Public Interface */}
        <Route path="/" element={<PassengerLanding />} />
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
