import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import api from '../utils/api';

const PassengerBagStatus = () => {
  const { pnr } = useParams();
  const [qrData, setQrData] = useState(null);
  const [bagStatus, setBagStatus] = useState([]);
  const [bagCount, setBagCount] = useState(1);
  const [tempBagCount, setTempBagCount] = useState(1);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const role = localStorage.getItem('role');
    if (role !== 'passenger') {
      navigate('/track');
      return;
    }
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const { data } = await api.get(`/passenger/qr/${pnr}`);
      setQrData(data);
      const count = data.bagCount || 1;
      setBagCount(count);
      setTempBagCount(count);
      setLoading(false);
      fetchBagStatus(data.qrPayload?.trip_id);
    } catch (err) {
      alert('Failed to load data');
      setLoading(false);
    }
  };

  const confirmBagCount = async () => {
    setUpdating(true);
    try {
      await api.post('/passenger/update-bag-count', { pnr, bagCount: tempBagCount });
      setBagCount(tempBagCount);
      alert('Bag count updated!');
      fetchData();
    } catch (err) {
      alert('Failed to update');
    }
    setUpdating(false);
  };

  const fetchBagStatus = async (tripId) => {
    try {
      const { data } = await api.get(`/luggage/manifest/${tripId || 'TRIP001'}`);
      const myBags = data.manifest.filter(bag => bag.passenger_hash?.includes(pnr));
      setBagStatus(myBags);
    } catch (err) {
      console.error('Failed to fetch bag status');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <p className="text-xl">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Navigation */}
      <nav className="w-full px-6 py-5 flex items-center justify-between max-w-7xl mx-auto border-b border-gray-200 dark:border-gray-800">
        <Link to="/" className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <svg className="w-8 h-8 text-green-500" fill="currentColor" viewBox="0 0 24 24">
            <path d="M4 16c0 .88.39 1.67 1 2.22V20c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h8v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1.78c.61-.55 1-1.34 1-2.22V6c0-3.5-3.58-4-8-4s-8 .5-8 4v10zm3.5 1c-.83 0-1.5-.67-1.5-1.5S6.67 14 7.5 14s1.5.67 1.5 1.5S8.33 17 7.5 17zm9 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm1.5-6H6V6h12v5z"/>
          </svg>
          BusTag
        </Link>
        <Link to="/track" className="text-sm font-medium hover:text-green-500">← Back</Link>
      </nav>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-6 py-12">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2">Your Trip Details</h1>
          <p className="text-gray-600 dark:text-gray-400">PNR: {pnr}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* QR Code Card */}
          <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700">
            <h2 className="text-xl font-bold mb-4 text-center">Show to Conductor</h2>
            
            {/* 4-Digit Code */}
            <div className="bg-green-50 dark:bg-green-900/20 p-6 rounded-xl mb-4">
              <p className="text-sm text-gray-600 dark:text-gray-400 text-center mb-2">Your Code</p>
              <p className="text-6xl font-bold font-mono text-center text-green-600">
                {pnr.substring(pnr.length - 4)}
              </p>
            </div>
            
            {/* QR Code */}
            {qrData && (
              <div className="flex justify-center mb-4">
                <div className="bg-white p-4 rounded-xl">
                  <QRCodeSVG
                    value={JSON.stringify({...qrData.qrPayload, bagCount})}
                    size={180}
                  />
                </div>
              </div>
            )}
            
            <div className="space-y-2 text-center">
              <p className="text-sm text-gray-600 dark:text-gray-400">Seat: <span className="font-bold">{qrData?.seat}</span></p>
              <p className="text-sm text-gray-600 dark:text-gray-400">Destination: <span className="font-bold">{qrData?.destination}</span></p>
            </div>
          </div>

          {/* Bag Count Card */}
          <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700">
            <h2 className="text-xl font-bold mb-6">Number of Bags</h2>
            <div className="flex items-center justify-center gap-6 mb-6">
              <button
                onClick={() => tempBagCount > 0 && setTempBagCount(tempBagCount - 1)}
                className="w-14 h-14 bg-gray-100 dark:bg-gray-700 rounded-full hover:bg-gray-200 dark:hover:bg-gray-600 flex items-center justify-center text-2xl font-bold transition-colors"
              >
                −
              </button>
              <div className="text-center">
                <p className="text-6xl font-bold text-green-500">{tempBagCount}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">bags</p>
              </div>
              <button
                onClick={() => setTempBagCount(tempBagCount + 1)}
                className="w-14 h-14 bg-gray-100 dark:bg-gray-700 rounded-full hover:bg-gray-200 dark:hover:bg-gray-600 flex items-center justify-center text-2xl font-bold transition-colors"
              >
                +
              </button>
            </div>
            
            {tempBagCount !== bagCount ? (
              <button
                onClick={confirmBagCount}
                disabled={updating}
                className="w-full bg-green-500 hover:bg-green-600 text-white py-3 rounded-lg font-bold transition-all disabled:opacity-50"
              >
                {updating ? 'Updating...' : '✓ Confirm Bag Count'}
              </button>
            ) : (
              <div className="text-center text-green-600 dark:text-green-400 font-medium py-3">
                ✓ Confirmed: {bagCount} bags
              </div>
            )}
          </div>
        </div>

        {/* Bag Status */}
        <div className="mt-6 bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">Your Luggage</h2>
            <button
              onClick={() => fetchBagStatus(qrData?.qrPayload?.trip_id)}
              className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg font-medium transition-colors"
            >
              Refresh
            </button>
          </div>
          
          {bagStatus.length > 0 ? (
            <div className="space-y-3">
              {bagStatus.map((bag, idx) => (
                <div key={idx} className="bg-gray-50 dark:bg-gray-700 p-4 rounded-xl flex justify-between items-center">
                  <div>
                    <p className="font-mono text-lg font-bold">{bag.bag_qr_id}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {new Date(bag.created_at).toLocaleString()}
                    </p>
                  </div>
                  <span className={`px-4 py-2 rounded-full text-sm font-bold ${
                    bag.status === 'CHECKED_IN' ? 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400' :
                    bag.status === 'UNLOADED' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400' :
                    'bg-gray-100 text-gray-700'
                  }`}>
                    {bag.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
              </svg>
              <p className="text-gray-600 dark:text-gray-400 mb-2">No luggage checked in yet</p>
              <p className="text-sm text-gray-500">Show your code to the conductor</p>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full text-center py-6 border-t border-gray-200 dark:border-gray-900">
        <p className="text-sm text-gray-500">© 2024 BusTag. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default PassengerBagStatus;
