import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';

const PassengerLanding = () => {
  const [pnr, setPnr] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const response = await api.post('/auth/passenger/token', { pnr });
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('role', 'passenger');
      navigate(`/track-bag/${pnr}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Ticket not found: ' + err.message);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
      <div className="bg-white p-8 rounded-lg shadow-2xl w-96">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Track Your Luggage</h1>
        <p className="text-gray-600 mb-6">Enter your PNR to view bag status</p>

        {error && (
          <div className="bg-red-100 text-red-700 p-3 rounded mb-4">{error}</div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-6">
            <label className="block text-gray-700 mb-2 font-semibold">PNR / Ticket Number</label>
            <input
              type="text"
              value={pnr}
              onChange={(e) => setPnr(e.target.value)}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
              placeholder="Enter PNR"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
          >
            Track Bag
          </button>
        </form>
      </div>
    </div>
  );
};

export default PassengerLanding;
