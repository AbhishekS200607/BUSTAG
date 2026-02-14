import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';

const ConductorLogin = () => {
  const [pin, setPin] = useState('');
  const [tripId, setTripId] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    console.log('Login attempt:', { pin, tripId });
    console.log('API URL:', import.meta.env.VITE_API_URL);

    try {
      const response = await api.post('/auth/conductor/login', { pin, tripId });
      console.log('Login response:', response.data);
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('role', 'conductor');
      localStorage.setItem('trip_id', response.data.trip_id);
      navigate('/conductor/dashboard');
    } catch (err) {
      console.error('Login error:', err);
      console.error('Error response:', err.response);
      setError(err.response?.data?.error || 'Login failed: ' + err.message);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center">
      <div className="bg-gray-800 p-8 rounded-lg shadow-xl w-96">
        <h1 className="text-3xl font-bold text-white mb-6">Conductor Login</h1>
        
        {error && (
          <div className="bg-red-500 text-white p-3 rounded mb-4">{error}</div>
        )}

        <form onSubmit={handleLogin}>
          <div className="mb-4">
            <label className="block text-gray-300 mb-2">Trip ID</label>
            <input
              type="text"
              value={tripId}
              onChange={(e) => setTripId(e.target.value)}
              className="w-full px-4 py-2 bg-gray-700 text-white rounded"
              required
            />
          </div>

          <div className="mb-6">
            <label className="block text-gray-300 mb-2">PIN</label>
            <input
              type="password"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              className="w-full px-4 py-2 bg-gray-700 text-white rounded"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700"
          >
            Login
          </button>
        </form>
      </div>
    </div>
  );
};

export default ConductorLogin;
